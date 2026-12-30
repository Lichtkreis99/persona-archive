/* 高考册 · 理科题的可拖图
   只让现象自己发生：不标读数、不提示对错、不替考生选。公式照原题的条件算，不是摆样子。 */
(function () {
  'use strict';
  const D=Math.PI/180, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
  const f=n=>+n.toFixed(2);
  const line=(d,c='s',more='')=>`<path class="${c}" ${more} d="${d}"/>`;
  const text=(x,y,t,more='')=>`<text x="${f(x)}" y="${f(y)}" ${more}>${t}</text>`;
  const mid='text-anchor="middle"', dash='stroke-dasharray="4 4"', ink='var(--gk-ink)';
  const plot=(fn,a,b,n=120)=>'M'+Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)).map(f).join(' ')).join('L');

  // 坐标轴：左下角 (x,y)，横轴到 right，纵轴到 top
  const axes=(x,y,right,top)=>line(`M${x} ${y}H${right}M${right-6} ${y-4}L${right} ${y} ${right-6} ${y+4}M${x} ${y}V${top}M${x-4} ${top+6}L${x} ${top} ${x+4} ${top+6}`);

  // —— 各题背后的量，核对脚本会拿它们和答案对照 ——
  const law={
    // 水库：把斜的那一块削平，底面积是多少
    block:t=>mix(140,184,t),
    // 三个数：0.1 换成 x
    trio:x=>({a:x*Math.exp(x),b:x/(1-x),c:-Math.log(1-x)}),
    edge:t=>mix(3,3*Math.sqrt(3),t),
    // f 关于 x = 3/2 对称，f′ 关于 x = 2 对称；上下平移、换波形都不违反条件
    wave:t=>x=>1.5*(t-.5)+Math.cos(Math.PI*(x-1.5))+.5*Math.sin(2*Math.PI*(t-.5))*Math.cos(3*Math.PI*(x-1.5)),
    // 搬物资：先从二楼升到四楼，再绕半圈
    haul:t=>({up:5.4*clamp(t/.35),turn:Math.PI*clamp((t-.35)/.65)}),
    // 变轨：克服引力做的功、动能的减少，单位都是 GMm/r₁
    climb:t=>{ const r=1+.7*t; return {r,pull:1-1/r,slow:.5*(1-1/r)}; },
    // 过弯：平衡角由 tan θ = gr/v² 定，偏一点就往外甩或往里倒
    balance:Math.atan(10*10/14**2)/D,
    lean:t=>mix(55,14,t),
    tip:a=>{ const d=a-law.balance; return Math.abs(d)<1.6?0:Math.sign(d)*Math.min(12,2+Math.abs(d)*.7); },
    // 种树：四处各能站住几棵，冲下来多少泥
    zones:[[24,132,5,.2],[132,156,1,.95],[156,226,2,.85],[226,318,3,.8]],
    grove:t=>{ const x=mix(34,308,t), i=law.zones.findIndex(z=>x<=z[1]); return {x,i,n:law.zones[i][2],mud:law.zones[i][3]}; },
    // 大棚：按 2 月 26 日出现、3 月 29 日最大反推出顶部保温被的位置和粗细
    day:t=>mix(16,350,t),
    shade:sun=>{
      const h=110, c=1/Math.tan(sun*D), r=.1336*h/Math.sin(sun*D), x=.7618*h-h*c;
      return {from:Math.max(0,x-r),to:Math.max(0,x+r),raw:[x-r,x+r],wide:Math.max(0,x+r)-Math.max(0,x-r)};
    }
  };

  // 选考换科以后多出来的四幅。历史、政治其余的题没有可拖的东西，不硬做
  Object.assign(law,{
    // 五只鼎的大小，和散在地上时的位置
    dings:[[1,214,-14],[.87,66,9],[.75,286,16],[.64,140,-22],[.54,22,24]],
    // 疟原虫：没用药时正常的长得快，用药以后只剩突变的能长；突变的一开始就有
    strain:t=>{ const d=.32, free=Math.min(t,d), drug=Math.max(0,t-d);
      return {plain:16*Math.exp(1.25*free)*Math.exp(-7.5*drug),mutant:2*Math.exp(.55*free)*Math.exp(3.4*drug)}; },
    // 互换：每条染色单体上的两个基因，靠内两条的下半截随 t 对调
    strands:t=>t>=.5?['AB','Ab','aB','ab']:['AB','AB','ab','ab'],
    // 信使 RNA：第四个是提前出现的终止密码子，最后一个是本来的终止密码子
    codons:['AUG','GCU','UAC','UAG','GAA','CCU','UAA'],
    anti:c=>[...c].map(x=>({A:'U',U:'A',G:'C',C:'G'})[x]).join('')
  });
  const MORE={
    ls1:{w:320,h:150,t:0,tip:['拖动，把五只鼎排好','Drag to line up the vessels'],name:'五只大小不同的铜鼎，可以从散乱排成一列',draw(t) {
      const X=n=>30+(n-1)*32.5, e=t*t*(3-2*t);
      const ding=(x,y,k)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><path d="M-11 -30v-9h6v9M5 -30v-9h6v9" class="s"/><path d="M-10 -10L-12 0M0 -8V0M10 -10L12 0" class="s" style="stroke-width:3"/><path class="f" d="M-17 -30H17V-20Q17 -7 0 -7T-17 -20Z" style="fill:#999"/><path class="s" d="M-16 -23H16"/></g>`;
      return line('M8 104H312')+law.dings.map(([k,x,up],i)=>ding(mix(x,X(i+1),e),mix(104-Math.max(0,up),104,e)-10*Math.sin(Math.PI*e),k*.88)).reverse().join('')+
        line(Array.from({length:9},(_,i)=>`M${X(i+1)} 108v${(i+1)%2 && i>1?9:5}`).join(''))+
        [['士',3],['卿大夫',5],['诸侯',7],['王',9]].map(([s,n])=>text(X(n),131,s,mid)+text(X(n),146,n,mid+' style="font-size:11px"')).join('');
    }},
    sw6:{w:320,h:186,t:0,tip:['拖动，把靠里的两截换过来','Drag to swap the inner segments'],name:'一对同源染色体的四条染色单体，靠里两条的下半截可以互换',draw(t) {
      const x=[86,116,204,234], e=t*t*(3-2*t), rod=(x,a,b,c,dy=0)=>`<path d="M${f(x)} ${a+dy}V${b+dy}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`, K=ink, W='#aaa';
      const gene=(x,y,s,c)=>text(x,y+4,s,mid+` style="font-size:12px;fill:${c===K?'#fff':'#000'}"`), up=62*Math.sin(Math.PI*e)**2, down=up/9, p=mix(x[1],x[2],e), q=mix(x[2],x[1],e);
      return x.map((a,i)=>rod(a,18,i%3?98:168,i<2?K:W)).join('')+rod(p,116,168,K,-up)+rod(q,116,168,W,down)+
        `<ellipse cx="101" cy="84" rx="20" ry="7" fill="${K}"/><ellipse cx="219" cy="84" rx="20" ry="7" fill="${W}"/>`+
        gene(x[0],44,'A',K)+gene(x[1],44,'A',K)+gene(x[2],44,'a',W)+gene(x[3],44,'a',W)+gene(x[0],148,'B',K)+gene(x[3],148,'b',W)+gene(p,148-up,'B',K)+gene(q,148+down,'b',W)+
        line(`M${x[1]} 98L${f(p)} ${f(116-up)}M${x[2]} 98L${f(q)} ${f(116+down)}`,'s','stroke-dasharray="2 4"');
    }},
    sw8:{w:330,h:176,t:0,tip:['拖动时间，看虫子的数量','Drag through time and watch the numbers'],name:'培养皿里两种疟原虫，右边两条曲线是数量随时间的变化',draw(t,now,m) {
      const {plain,mutant}=law.strain(t), cx=80, cy=82, d=.32, X=u=>190+u*128, Y=n=>148-n*4.6;
      m.hi=Math.max(m.hi ?? t,t);
      // 向日葵式排点，两种虫各占一半格子
      const spot=i=>{ const r=64*Math.sqrt((i+.5)/60), a=i*2.39996; return [cx+r*Math.cos(a),cy+r*Math.sin(a)]; };
      const bugs=(n,side)=>Array.from({length:Math.min(30,Math.round(n))},(_,j)=>{ const [x,y]=spot(((j*7+3)%30)*2+side); return `<circle cx="${f(x)}" cy="${f(y)}" r="${side?4.6:5}" fill="${side?ink:'#fff'}" stroke="${ink}"/>`; }).join('');
      const curve=(key,more)=>m.hi>0?line(plot(u=>[X(u),Y(law.strain(u)[key])],0,m.hi,90),'s',more):'';
      return `<circle class="s" cx="${cx}" cy="${cy}" r="72"/>`+bugs(plain,0)+bugs(mutant,1)+(t>d?text(cx,172,'加了青蒿素',mid):text(cx,172,'没有加药',mid))+
        axes(190,148,324,14)+text(196,22,'数量')+text(318,166,'时间','text-anchor="end"')+line(`M${X(d)} 148V34`,'s',dash)+text(X(d)+4,44,'加药')+
        curve('plain','stroke-dasharray="6 4"')+curve('mutant','style="stroke-width:2"')+
        [['plain','#fff'],['mutant',ink]].map(([k,c])=>`<circle cx="${f(X(t))}" cy="${f(Y(law.strain(t)[k]))}" r="3.6" fill="${c}" stroke="${ink}"/>`).join('')+
        `<circle cx="252" cy="8" r="4" fill="#fff" stroke="${ink}"/>`+text(260,12,'正常')+`<circle cx="294" cy="8" r="4" fill="${ink}"/>`+text(301,12,'突变');
    }},
    sw9:{w:330,h:176,t:0,tip:['拖动，让核糖体往前走','Drag to move the ribosome along'],name:'核糖体沿着信使 RNA 移动，逐个读密码子，肽链随着变长',draw(t) {
      const n=law.codons.length, at=t*(n-1), c=Math.round(at), X=i=>33+i*44, x=X(at), off=Math.abs(at-c)*2, end=c===n-1;
      const arm=(x,y,s,dark)=>`<g transform="translate(${f(x)} ${f(y)})"><path class="${dark?'r':'s'}" d="M-12 0V-9M0 0V-9M12 0V-9M-15 -9H15M0 -9V-24Q-20 -28 -14 -40T0 -46Q20 -44 14 -36T0 -24M0 -46V-54" style="stroke-width:${dark?2.4:1.4}"/></g>`+text(x+33,y-6,s,'style="font-size:11px"');
      const size=Math.min(c+1,n-1), y=126-26*off, top=end?[X(n-1)-8,34]:[X(c),y-60];
      const beads=Array.from({length:size},(_,j)=>{ const k=size-1-j, a=top[0]-k*13, b=top[1]-(k%2?5:0); return `<circle class="f" cx="${f(a)}" cy="${f(b)}" r="6.5" style="fill:${k?'#ddd':'#999'}"/>`; }).join('');
      return `<rect x="${f(x-30)}" y="78" width="60" height="50" rx="20" fill="#eee" stroke="${ink}" stroke-dasharray="3 3"/><rect x="${f(x-26)}" y="132" width="52" height="24" rx="11" fill="#eee" stroke="${ink}" stroke-dasharray="3 3"/>`+
        line('M8 130H322')+law.codons.map((s,i)=>line(`M${X(i)-13} 130v5M${X(i)} 130v5M${X(i)+13} 130v5`)+text(X(i),149,s,mid+(s==='UAG'?' font-weight="700"':''))).join('')+
        (end?'':arm(X(c),y,law.anti(law.codons[c]),law.codons[c]==='UAG'))+beads+text(8,172,'mRNA')+text(322,172,'三个字母读一次','text-anchor="end"');
    }}
  };

  // 2023 年的八幅
  const corners=[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]].map(p=>p.map(n=>n/2));
  Object.assign(law,{
    // 指数上的抛物线：a 从 −2.8 拖到 3.2
    slide:t=>mix(-2.8,3.2,t),
    bowl:a=>x=>2**(x*(x-a)),
    // 声压：电动汽车的 40 dB 算一格，每多 20 dB 大十倍
    level:t=>mix(40,90,t),
    loud:L=>10**((L-40)/20),
    // 圆盘从平放转到对着体对角线，再转到竖直；返回边缘各点
    tilt:t=>t*90*D,
    rim:(t,n=72)=>{
      const q=law.tilt(t), u=[1/Math.SQRT2,-1/Math.SQRT2,0], v=[Math.cos(q)/Math.SQRT2,Math.cos(q)/Math.SQRT2,Math.sin(q)];
      return Array.from({length:n},(_,i)=>{ const a=2*Math.PI*i/n; return u.map((k,j)=>.6*(k*Math.cos(a)+v[j]*Math.sin(a))); });
    },
    poke:t=>Math.max(...law.rim(t,360).flat().map(Math.abs))-.5,
    // 液流：水面高 h，水从小孔平着射出，y = x²/4h。光每次碰到水面，入射角不到临界角就漏出去
    head:t=>mix(5,88,t*t),
    beam:(h,drop=68,half=7)=>{
      const go=.35, pts=[[0,0]], keep=Math.sqrt(1-1/1.33**2);
      let [x,y,a,b]=[0,0,1,0];
      for (let i=0;i<4000;i++) {
        x+=a*go; y+=b*go;
        if (y>=drop) return {pts:[...pts,[x,y]],out:null};
        const mid=x*x/(4*h), side=y<mid-half?-1:y>mid+half?1:0;
        if (!side) continue;
        const m=x/(2*h), k=Math.hypot(1,m), n=[m/k*-side,side/k], c=a*n[0]+b*n[1];
        pts.push([x,y]);
        if (c<=0) continue;
        if (c>keep) { const r=1.33, w=Math.sqrt(1-r*r*(1-c*c))-r*c; return {pts,out:[r*a+w*n[0],r*b+w*n[1]]}; }
        a-=2*c*n[0]; b-=2*c*n[1];
      }
      return {pts,out:null};
    },
    // 三处拉力：后面拖着几节就管几份，加速时每一份一起变大
    pulls:t=>[3,2,1].map(n=>n*(1+1.5*t)),
    // 圆环：沿杆 ω²r·sin²60° = k(r − 0.1) + g·cos60°，到末端 0.2 m 就被挡住
    spin:t=>20*t,
    ring:w=>{ const k=100-.75*w*w; return k<=25?.2:5/k; },
    // 太阳高度：夏至前后，lat 纬度，h 地方时
    clock:t=>mix(4,20,t),
    high:(lat,h,sun=23.4)=>Math.asin(Math.sin(lat*D)*Math.sin(sun*D)+Math.cos(lat*D)*Math.cos(sun*D)*Math.cos((h-12)*15*D))/D,
    // 虹的顶端离地面多高：42° 减去太阳高度。太阳没出来就没有
    bow:sun=>sun>0?Math.max(0,42-sun):0,
    // 橄榄苗：五组在 1、3、5 小时的鲜重，照原图量的；中间按直线连
    soak:[[2.15,2.15,2.15],[2.6,2.75,2.26],[2.66,1.92,1.77],[3,2.95,2.56],[3.21,1.97,1.82]],
    olive:(k,h)=>{ const v=law.soak[k], n=(h-1)/2; return n<1?mix(v[0],v[1],n):mix(v[1],v[2],n-1); },
    // 载体：转一圈搬两个离子，下面少两个，上面多两个
    pump:t=>({open:clamp((t-.42)/.16),load:clamp(t/.3),drop:clamp((t-.64)/.3)})
  });
  // 站在平地上，左东右西。太阳在一边，虹在另一边
  function sky(cx,base,lat,h,R,name) {
    const sun=law.high(lat,h), side=h<12?-1:1, up=law.bow(sun), far=R*.72, id='gk-sky'+lat, y=base+far*Math.tan(sun*D), x=cx-side*far;
    const band=[0,5,10].map((k,i)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f((far*Math.tan(42*D)-k)*.42)}" ry="${f(far*Math.tan(42*D)-k)}" fill="none" stroke="${['#444','#888','#bbb'][i]}" stroke-width="4"/>`).join('');
    return `<defs><clipPath id="${id}"><rect x="${cx-R-12}" y="0" width="${2*R+24}" height="${base}"/></clipPath></defs><g clip-path="url(#${id})">`+
      line(`M${cx-R} ${base}A${R} ${R} 0 0 1 ${cx+R} ${base}`,'s','stroke-dasharray="2 5"')+
      line(Array.from({length:14},(_,i)=>`M${f(x-34+i*17%68)} ${f(base-8-(i*23)%Math.round(R*.7))}l-2 9`).join(''),'s','style="stroke-width:.7"')+(up?band:'')+
      `<circle class="f" cx="${f(cx+side*R*Math.cos(sun*D))}" cy="${f(base-R*Math.sin(sun*D))}" r="9"/></g>`+
      line(`M${cx-R-10} ${base}H${cx+R+10}`)+line(`M${cx} ${base-16}V${base-7}M${cx-4} ${base}L${cx} ${base-7} ${cx+4} ${base}M${cx-5} ${base-12}H${cx+5}`,'r')+`<circle cx="${cx}" cy="${base-20}" r="3.6" fill="${ink}"/>`+
      text(cx-R-6,base+14,'东',mid)+text(cx+R+6,base+14,'西',mid)+(name?text(cx,base+14,name,mid):'');
  }
  // 时刻表：横轴和下面的滑轨对齐
  const hours=(w,y)=>[6,9,12,15,18].map(h=>{ const x=mix(.07,.93,(h-4)/16)*w; return line(`M${f(x)} ${y}v5`)+text(x,y-4,h+':00',mid+' style="font-size:11px"'); }).join('');
  const Y23={
    'sx23-4':{w:320,h:172,t:.36,tip:['拖动 a','Drag a'],name:'函数 f(x) 的图象，a 可以左右移动，0 到 1 之间涂了灰',draw(t) {
      const a=law.slide(t), g=law.bowl(a), X=x=>152+x*44, Y=y=>146-y*44;
      return `<defs><clipPath id="gk-bowl"><rect x="8" y="6" width="304" height="150"/></clipPath></defs><rect x="${X(0)}" y="10" width="44" height="136" fill="#ddd"/>`+
        line(`M8 146H312M306 142L312 146 306 150M${X(0)} 158V8M${X(0)-4} 14L${X(0)} 8 ${X(0)+4} 14`)+
        [-3,-2,-1,1,2,3].map(n=>line(`M${X(n)} 146v-4`)+text(X(n),162,String(n).replace('-','−'),mid)).join('')+text(X(0)-9,162,'O',mid)+text(307,138,'x','font-style="italic"')+
        `<g clip-path="url(#gk-bowl)">${line(plot(x=>[X(x),clamp(Y(g(x)),-40,400)],-3.2,3.6,260),'r')}</g>`+
        `<circle cx="${f(X(a))}" cy="146" r="3.6" fill="${ink}"/>`+text(X(a),136,'a',mid+' font-style="italic" font-weight="700"');
    }},
    'sx23-10':{w:330,h:178,t:0,tip:['拖动声压级，看声压有几格','Drag the level and watch the pressure'],name:'声压级从 40 分贝拖到 90 分贝，方格表示声压，电动汽车的声压是一格',draw(t) {
      const L=law.level(t), n=law.loud(L), size=8.6, x0=27, y0=22, X=v=>mix(.07,.93,(v-40)/50)*330;
      const cell=i=>[x0+Math.floor(i/10)*size,y0+(i%10)*size], whole=Math.min(320,Math.floor(n+1e-9)), part=n-whole;
      const [a,b]=cell(whole);
      return line(Array.from({length:33},(_,i)=>`M${f(x0+i*size)} ${y0}v${10*size}`).join('')+Array.from({length:11},(_,i)=>`M${x0} ${f(y0+i*size)}h${f(32*size)}`).join(''),'s','style="stroke-width:.4"')+
        `<path fill="${ink}" d="${Array.from({length:whole},(_,i)=>{ const [x,y]=cell(i); return `M${f(x+.8)} ${f(y+.8)}h${f(size-1.6)}v${f(size-1.6)}h-${f(size-1.6)}Z`; }).join('')}"/>`+
        (part>.02?`<rect x="${f(a+.8)}" y="${f(b+.8)}" width="${f((size-1.6)*part)}" height="${f(size-1.6)}" fill="#777"/>`:'')+
        text(x0,14,'声压（电动汽车的是一格）')+
        [[60,90,'燃油',128],[50,60,'混动',128]].map(([p,q,s,y])=>line(`M${f(X(p)+2)} ${y-4}v4H${f(X(q)-2)}v-4`)+text((X(p)+X(q))/2,y+14,s,mid)).join('')+text(X(40)+6,142,'电动',mid)+
        [40,50,60,70,80,90].map(v=>line(`M${f(X(v))} 160v-6`)+text(X(v),173,v,mid+' style="font-size:11px"')).join('')+text(326,150,'dB','text-anchor="end" style="font-size:11px"');
    }},
    'sx23-12':{w:300,h:206,t:0,tip:['拖动，转一转圆盘','Drag to tilt the disc'],name:'棱长一米的正方体里放着直径一点二米的薄圆盘，圆盘可以转动',draw(t) {
      const A=22*D, B=20*D, k=126, at=([x,y,z])=>[150+k*(x*Math.cos(A)-y*Math.sin(A)),102-k*(z*Math.cos(B)+(x*Math.sin(A)+y*Math.cos(A))*Math.sin(B))];
      const go=a=>a.map(p=>at(p).map(f).join(' ')), v=go(corners), rim=law.rim(t), r=go(rim), off=rim.map(p=>Math.max(...p.map(Math.abs))>.5+1e-9);
      // 转过去以后圆盘面朝里外两条对角线，露在箱子外面的边描粗
      const out=r.map((p,i)=>off[i] || off[(i+1)%72]?`M${p}L${r[(i+1)%72]}`:'').join('');
      return line([[6,2],[6,5],[6,7]].map(([a,b])=>`M${v[a]}L${v[b]}`).join(''),'s',dash)+`<path d="M${r.join('L')}Z" fill="#999" fill-opacity=".45" stroke="${ink}"/>`+
        line([[0,1],[1,2],[2,3],[3,0],[0,4],[1,5],[3,7],[4,5],[4,7]].map(([a,b])=>`M${v[a]}L${v[b]}`).join(''))+(out?line(out,'r','style="stroke-width:4"'):'');
    }},
    'wl23-3':{w:330,h:178,t:.2,tip:['拖动，加水','Drag to add water'],name:'塑料瓶侧面有小孔，水射出来，激光射进小孔',draw(t) {
      const h=law.head(t), x0=112, y0=104, {pts,out}=law.beam(h), P=([x,y])=>`${f(x0+x)} ${f(y0+y)}`, end=Math.sqrt(4*h*68), last=pts.at(-1);
      const edge=k=>plot(x=>[x0+x,Math.min(172,y0+x*x/(4*h)+k)],0,end,60);
      return line(`M42 14V118Q42 124 48 124H106Q112 124 112 118V112M112 96V14M30 172H320M34 124H120V172M34 124V172`)+
        `<path d="M43 ${f(y0-h)}H111V123H43Z" fill="#e4e4e4"/><path d="${edge(-7)}L${edge(7).slice(1).split('L').reverse().join('L')}Z" fill="#e4e4e4"/>`+line(`M42 ${f(y0-h)}H112`)+line(edge(-7)+edge(7),'s','style="stroke-width:.8"')+
        `<rect x="4" y="${y0-6}" width="26" height="12" fill="#555"/>`+line(`M30 ${y0}H${x0}L${pts.map(P).join('L')}`,'r')+
        (out?line(`M${P(last)}l${f(out[0]*46)} ${f(out[1]*46)}`,'r','stroke-dasharray="4 3"'):'');
    }},
    'wl23-5':{w:330,h:128,t:0,live:true,tip:['拖动，让火车头使劲','Drag to make the engine pull harder'],name:'火车头用三根弹簧拉着三节车厢，弹簧拉得越长，拉力越大',draw(t,now,m) {
      const T=law.pulls(t), gap=T.map(n=>7+n*4.6), W=42, y=92, s=[];
      // 匀速时路边的桩子匀速后退，加速时越退越快，到顶了再从头来
      const dt=Math.min(100,now-(m.now ?? now)); m.now=now;
      m.v=t<.02?.04:(m.v ?? .04)>.3?.04:(m.v ?? .04)+dt*t*.00005; m.x=((m.x ?? 0)+m.v*dt)%44;
      let x=318-W;
      const car=(x,head)=>`<rect x="${f(x)}" y="${head?y-34:y-26}" width="${W}" height="${head?28:20}" rx="3" fill="${head?'#999':'#eee'}" stroke="${ink}"/>${head?`<path d="M${f(x+27)} ${y-34}v-9h7v9" fill="#999" stroke="${ink}"/>`:''}<circle class="f" cx="${f(x+10)}" cy="${y-5}" r="5"/><circle class="f" cx="${f(x+W-10)}" cy="${y-5}" r="5"/>`;
      s.push(car(x,true));
      gap.forEach((g,i)=>{
        s.push(line(`M${f(x)} ${y-15}`+Array.from({length:9},(_,j)=>`L${f(x-g*(j+.5)/9)} ${y-15+(j%2?5:-5)}`).join('')+`L${f(x-g)} ${y-15}`,'r'));
        s.push(text(x-g/2,y-32,`T<tspan dy="3" style="font-size:9px">${i+1}</tspan>`,mid+' font-style="italic"'));
        x-=g+W; s.push(car(x));
      });
      return line(`M6 ${y}H324`)+line(Array.from({length:9},(_,i)=>`M${f(326-i*44-(m.x ?? 0)+22)} ${y+6}v14`).join(''),'s','style="stroke-width:3;stroke:#bbb"')+s.join('');
    }},
    'wl23-15':{w:320,h:186,t:0,live:true,tip:['拖动，转快一点','Drag to spin faster'],name:'细杆斜着绕竖直轴转动，圆环套在杆上，右边是转速表',draw(t,now,m) {
      const w=law.spin(t), r=law.ring(w), L=112, O=[104,148];
      m.a=(m.a ?? 0)+Math.min(100,now-(m.now ?? now))*w*.0004; m.now=now;
      const c=Math.cos(m.a), at=n=>[O[0]+L*n/.2*Math.sin(60*D)*c,O[1]-L*n/.2*(.5-.12*Math.sin(m.a))], [px,py]=at(.2), [x,y]=at(r), k=Math.hypot(px-O[0],py-O[1]) || 1, u=[(px-O[0])/k,(py-O[1])/k];
      const coil=Array.from({length:13},(_,i)=>{ const p=at(r*(i+.5)/13), q=i%2?5:-5; return `L${f(p[0]-u[1]*q)} ${f(p[1]+u[0]*q)}`; }).join('');
      const X=264, Y=92, turn=n=>(-210+240*n/20)*D, tick=(n,a,b)=>{ const q=turn(n); return `M${f(X+a*Math.cos(q))} ${f(Y+a*Math.sin(q))}L${f(X+b*Math.cos(q))} ${f(Y+b*Math.sin(q))}`; };
      return line(`M${O[0]} 20V172M${O[0]-22} 172H${O[0]+22}M${O[0]-5} 20H${O[0]+5}`,'s','style="stroke-width:3"')+line(`M${O.join(' ')}L${f(px)} ${f(py)}`)+line(`M${O.join(' ')}${coil}L${f(x)} ${f(y)}`,'r','style="stroke-width:1.5"')+
        `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="${ink}"/><circle class="f" cx="${f(px)}" cy="${f(py)}" r="3"/><circle class="f" cx="${O[0]}" cy="${O[1]}" r="3"/>`+text(O[0]-13,O[1]+4,'O',mid+' font-style="italic"')+text(px+(c<0?-11:11),py-5,'P',mid+' font-style="italic"')+
        line(`M${f(X+48*Math.cos(turn(0)))} ${f(Y+48*Math.sin(turn(0)))}A48 48 0 1 1 ${f(X+48*Math.cos(turn(20)))} ${f(Y+48*Math.sin(turn(20)))}`)+line([0,5,10,15,20].map(n=>tick(n,37,48)).join('')+Array.from({length:21},(_,n)=>tick(n,43,48)).join(''),'s','style="stroke-width:1"')+
        line(tick(w,0,36),'r')+`<circle cx="${X}" cy="${Y}" r="4" fill="${ink}"/>`+text(X-52,Y+42,'0',mid)+text(X,Y+42,'角速度',mid);
    }},
    'hx23-4':{w:330,h:150,t:0,tip:['拖动，让它分解','Drag to decompose it'],name:'一份硝酸羟胺的原子重新组合成氮气、水和氧气',draw(t) {
      const e=t*t*(3-2*t), H1=[[34,52],[34,98],[62,30]], from={N:[[66,75],[232,75]],O:[[116,75],[282,75],[206,32],[206,118]],H:[...H1,[140,104]]};
      const to={N:[[48,75],[70,75]],O:[[140,48],[140,108],[262,75],[288,75]],H:[[124,62],[156,62],[124,122],[156,122]]};
      const go=(a,b)=>a.map((p,i)=>[mix(p[0],b[i][0],e),mix(p[1],b[i][1],e)-14*Math.sin(Math.PI*e)*(i%2?1:-1)]), N=go(from.N,to.N), O=go(from.O,to.O), H=go(from.H,to.H);
      const bond=(p,q,o)=>o>0?line(`M${p.map(f).join(' ')}L${q.map(f).join(' ')}`,'s',`style="stroke-width:2.4" opacity="${f(o)}"`):'', was=1-clamp(t/.22), now=clamp((t-.78)/.22);
      const ball=(p,r,c,s)=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}" stroke="${ink}"/>`+text(p[0],p[1]+4,s,mid+` style="font-size:12px${c==='#444'?';fill:#fff':''}"`);
      return [[N[0],H[0]],[N[0],H[1]],[N[0],H[2]],[N[0],O[0]],[O[0],H[3]],[N[1],O[1]],[N[1],O[2]],[N[1],O[3]]].map(([p,q])=>bond(p,q,was)).join('')+
        [[N[0],N[1]],[O[2],O[3]],[O[0],H[0]],[O[0],H[1]],[O[1],H[2]],[O[1],H[3]]].map(([p,q])=>bond(p,q,now)).join('')+
        H.map(p=>ball(p,9,'#fff','H')).join('')+O.map(p=>ball(p,13,'#ddd','O')).join('')+N.map(p=>ball(p,13,'#444','N')).join('')+
        (was>.5?line('M14 14H8V136H14M156 14h6V136h-6M186 14h-6V136h6M306 14h6V136h-6')+text(170,20,'+',mid)+text(320,20,'−',mid):'');
    }},
    'dl23-10':{w:320,h:178,t:.5,tip:['拖动时间','Drag through the day'],name:'夏天的武夷山，太阳从东边升起，西边落下，雨幕在太阳对面',draw(t) {
      return sky(160,132,27.7,law.clock(t),112)+hours(320,170);
    }},
    'dl23-11':{w:340,h:178,t:.5,tip:['拖动时间，两地一起走','Drag time for both places'],name:'同一天的南方和北方，下面两条横线记下哪些时候天亮，哪些时候有虹',draw(t,now,m) {
      m.lo=Math.min(m.lo ?? t,t); m.hi=Math.max(m.hi ?? t,t);
      const h=law.clock(t), X=v=>mix(.07,.93,(v-4)/16)*340, a=law.clock(m.lo), b=law.clock(m.hi);
      // 只记拖到过的时段：细线是天亮，粗线是能见到虹
      const log=(lat,y)=>Array.from({length:Math.round((b-a)*10)},(_,i)=>{ const v=a+i/10+.05, sun=law.high(lat,v); return sun<=0?'':`<rect x="${f(X(v-.05))}" y="${law.bow(sun)?y-3:y-.6}" width="2" height="${law.bow(sun)?6:1.2}" fill="${ink}"/>`; }).join('');
      return sky(88,100,28,h,66,'南方')+sky(252,100,46,h,66,'北方')+log(28,130)+log(46,144)+text(10,134,'南',mid)+text(10,148,'北',mid)+line(`M${f(X(h))} 124V150`,'s','stroke-dasharray="2 3"')+hours(340,171);
    }},
    'sw23-8':{w:330,h:168,t:0,tip:['拖动，多泡一会儿','Drag to soak them longer'],name:'五棵橄榄苗，第一棵泡清水，后面依次是低浓度和高浓度的 IBA、低浓度和高浓度的 NAA。泡的时间不同，苗的大小也不同',draw(t) {
      const h=mix(1,5,t), base=112;
      const plant=(x,g)=>{ const H=g*31, n=Math.round(g*3.4), leaf=(y,s,k)=>`<path class="f" d="M${x} ${f(y)}q${f(s*9*k)} ${f(-13*k)} ${f(s*23*k)} ${f(-9*k)}q${f(-s*8*k)} ${f(11*k)} ${f(-s*23*k)} ${f(9*k)}Z" style="fill:#999"/>`;
        return line(`M${x} ${base}V${f(base-H)}`,'s','style="stroke-width:2.4"')+Array.from({length:n},(_,i)=>{ const q=(i+1)/n; return leaf(base-H*(.18+.8*q),i%2?1:-1,mix(1,.62,q)); }).join('')+
          line(`M${x} ${base}v20M${x} ${base+3}q-9 5 -12 13M${x} ${base+3}q9 5 12 13M${x} ${base+9}q-4 4 -5 11M${x} ${base+9}q4 4 5 11`,'s','style="stroke-width:1.2"'); };
      return line(`M6 ${base}H324`)+law.soak.map((_,k)=>plant(34+k*65.5,law.olive(k,h))).join('')+['清水','低','高','低','高'].map((s,k)=>text(34+k*65.5,base+36,s,mid+' style="font-size:12px"')).join('')+
        line(`M84 ${base+41}H181M215 ${base+41}H312`,'s','style="stroke-width:1"')+text(132,base+54,'IBA',mid+' style="font-size:12px"')+text(263,base+54,'NAA',mid+' style="font-size:12px"');
    }},
    'sw23-9':{w:330,h:150,t:0,tip:['拖动，让核糖体干活','Drag to run the ribosome'],name:'基因被敲除的细胞。核糖体停在内质网膜上，新做出来的肽链直接穿进膜里面，做好的蛋白 P 一个个留在腔里',draw(t) {
      const N=7, k=Math.min(N,Math.floor(t*N)), q=t>=1?0:t*N-k, y=52, X=88;
      const blob=(x,y)=>`<path class="f" d="M${x-7} ${y}q-2 -9 6 -8q9 -3 9 5q3 9 -6 9q-8 2 -9 -6Z" style="fill:#777"/>`;
      const chain=Array.from({length:Math.round(q*13)},(_,i)=>`<circle cx="${f(X+Math.sin(i*.9)*5)}" cy="${f(y+7+i*4.6)}" r="3" fill="#777" stroke="${ink}" stroke-width=".8"/>`).join('');
      return line(`M18 ${y}H${X-6}M${X+6} ${y}H300Q318 ${y} 318 ${y+18}V118Q318 136 300 136H18M18 ${y+6}H${X-6}M${X+6} ${y+6}H296Q312 ${y+6} 312 ${y+20}V116Q312 130 296 130H18`)+
        line(`M24 ${y-13}H${f(mix(110,250,t))}`,'s','stroke-dasharray="7 3"')+`<ellipse cx="${X}" cy="${y-21}" rx="19" ry="12" fill="#fff" stroke="${ink}" stroke-width="1.6"/><ellipse cx="${X}" cy="${y-8}" rx="13" ry="7" fill="#ddd" stroke="${ink}" stroke-width="1.6"/>`+chain+
        Array.from({length:k},(_,i)=>blob(130+i%4*44+(i>3?20:0),i>3?112:82)).join('')+text(46,98,'内质网腔',mid+' style="font-size:12px"');
    }},
    'sw23-14':{w:320,h:168,t:0,tip:['拖动，让载体转一轮','Drag through one cycle'],name:'嵌在膜里的载体，开口从朝下变成朝上，两个钙离子先从下面进来，再从上面出去',draw(t) {
      const {open:e,load,drop}=law.pump(t), X=160, a=58, b=106, heads=y=>Array.from({length:16},(_,i)=>10+i*20).filter(x=>Math.abs(x-X)>42).map(x=>`<circle cx="${x}" cy="${y}" r="8" fill="#eee" stroke="${ink}"/>`).join('');
      const tails=Array.from({length:16},(_,i)=>10+i*20).filter(x=>Math.abs(x-X)>42).map(x=>`M${x-3} ${a+8}v13M${x+3} ${a+8}v13M${x-3} ${b-8}v-13M${x+3} ${b-8}v-13`).join('');
      const top=mix(4,24,e), low=mix(24,4,e), wing=s=>`<path class="f" d="M${f(X+s*top)} ${a-18}Q${f(X+s*(top+20))} ${a-22} ${f(X+s*(top+18))} ${a-4}L${f(X+s*(low+18))} ${b+4}Q${f(X+s*(low+20))} ${b+22} ${f(X+s*low)} ${b+18}L${X+s*3} ${(a+b)/2}Z" style="fill:#888"/>`;
      const ion=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#fff" stroke="${ink}" stroke-width="2"/>`, go=(p,q,k)=>p.map((v,i)=>mix(v,q[i],k));
      const own=[[[134,150],[X-4,90],[X-5,74],[128,20]],[[190,152],[X+5,94],[X+5,78],[190,16]]].map(([p,q,r,s])=>drop>0?go(r,s,drop):e>0?go(q,r,e):go(p,q,load));
      const P=t<.12?0:t<.42?clamp((t-.12)/.12):1-clamp((t-.58)/.14);
      return line(tails,'s','style="stroke-width:1.2"')+heads(a)+heads(b)+wing(-1)+wing(1)+[[60,20],[84,10],[104,28],[222,12],[238,30],[262,16],[40,32],[284,34]].map(p=>ion(...p)).join('')+[[92,146],[236,142]].map(p=>ion(...p)).join('')+own.map(p=>ion(...p)).join('')+
        (P>.05?`<g opacity="${f(P)}"><circle cx="208" cy="122" r="9" fill="#fff" stroke="${ink}"/>`+text(208,126,'P',mid+' style="font-size:12px"')+'</g>':'');
    }}
  };

  // 2024 年福建卷的十幅
  Object.assign(law,{
    // f(x) 只知道比前两项的和大，这里是它最少有多少
    floor:n=>{ let a=1, b=2; for (let i=2;i<n;i++) [a,b]=[b,a+b]; return n<2?a:b; },
    upto:t=>Math.round(mix(2,20,t)),
    // 丝带：(x + 2)·|PF| = 4 在 x 轴上方的一半，u 从 0 到 1 是从原点到最右端
    ribbon:x=>Math.sqrt(Math.max(0,(4/(x+2))**2-(x-2)**2)),
    right:2*Math.SQRT2,
    // 乙的二十四种出牌次序，甲固定出 1 3 5 7
    orders:(()=>{ const all=[], go=(p,rest)=>rest.length?rest.forEach(v=>go([...p,v],rest.filter(x=>x!==v))):all.push(p); go([],[2,4,6,8]); return all; })(),
    wins:p=>p.filter((v,i)=>2*i+1>v).length,
    // 六项里删两项的十五种删法
    cuts:Array.from({length:6},(_,i)=>Array.from({length:5-i},(_,j)=>[i,i+1+j])).flat(),
    // 试管：0.4 秒一个来回，刚放手时在最高处
    bob:s=>Math.cos(2*Math.PI*s/.4),
    // 莫比乌斯环的边：u 走两圈才回到原处
    rimAt:(u,w=.3)=>{ const q=u/2+Math.PI/2, r=1+w*Math.cos(q); return [r*Math.cos(u),r*Math.sin(u),w*Math.sin(q)]; },
    // 沙包：两次最高点都是 3.2 m，水平速度 6 和 7
    toss:(v,s)=>[v*s,1.4+6*s-5*s*s],
    // 仰望天空的照片：正中是天顶，离正中多远按天顶距算；下南上北，左东右西
    dome:(lat,h,sun)=>{ const a=law.high(lat,h,sun), z=90-a, y=Math.cos(sun*D)*Math.cos((h-12)*15*D)*Math.sin(lat*D)-Math.sin(sun*D)*Math.cos(lat*D), x=Math.cos(sun*D)*Math.sin((h-12)*15*D), k=Math.hypot(x,y) || 1;
      return [x/k*z/90,y/k*z/90]; },
    // 从春分拖到年底，太阳直射到哪条纬线
    tiltOf:t=>23.4*Math.sin(2*Math.PI*285*t/365),
    // 模板链从 3′ 往 5′ 读，RNA 从 5′ 往 3′ 长
    template:'GTTCTA'
  });
  const card=(x,y,n,dark)=>`<rect x="${f(x)}" y="${f(y)}" width="30" height="40" rx="4" fill="${dark?'#ddd':'#fff'}" stroke="${ink}"/>`+text(x+15,y+27,n,mid+' style="font-size:18px"');
  const atom=(p,r,c,s)=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}" stroke="${ink}"/>`+text(p[0],p[1]+4,s,mid+' style="font-size:12px;fill:#fff"');
  const FJ24={
    'sx24-8':{w:330,h:186,t:0,tip:['拖动，一项一项往后加','Drag to add term by term'],name:'横轴是 1 到 20，每一项至少要有前两项的和那么高，纵轴每格大十倍',draw(t) {
      const n=law.upto(t), X=i=>40+i*14, Y=v=>164-Math.log10(v)*33;
      return axes(40,164,328,10)+[10,100,1000,1e4].map(v=>line(`M40 ${f(Y(v))}H322`,'s','stroke-dasharray="1 5" style="stroke-width:.8"')+text(36,Y(v)+4,v,'text-anchor="end" style="font-size:11px"')).join('')+
        Array.from({length:n},(_,i)=>{ const k=i+1, y=Y(law.floor(k)); return k<3?`<circle cx="${X(k)}" cy="${f(y)}" r="3.4" fill="${ink}"/>`:line(`M${X(k)} ${f(y)}V${f(y-13)}M${X(k)-3} ${f(y-9)}L${X(k)} ${f(y-13)} ${X(k)+3} ${f(y-9)}M${X(k)-5} ${f(y)}h10`); }).join('')+
        [1,5,10,15,20].map(k=>line(`M${X(k)} 164v4`)+text(X(k),180,k,mid+' style="font-size:11px"')).join('')+text(52,20,'箭头：至少比这里高');
    }},
    'sx24-11':{w:330,h:178,t:.2,tip:['拖动放大镜，沿着丝带走','Drag the lens along the ribbon'],name:'丝带曲线上有一点可以移动，右边是这一点附近放大以后的样子，横线是 y 等于 1',draw(t) {
      const x=law.right*(1-(1-t)**2)*.999+.001, y=law.ribbon(x), k=44, X=a=>46+a*k, Y=b=>100-b*k, Z=9, cx=264, cy=88, R=56;
      const curve=(a,b,fx,fy,n)=>plot(u=>{ const v=mix(a,b,1-(1-u)**2); return [fx(v),fy(law.ribbon(v))]; },0,1,n);
      const tail=plot(v=>[X(v),Y(-law.ribbon(v))],-.62,0,40), up=plot(v=>[X(v),Y(law.ribbon(v))],-.62,0,40);
      const zx=v=>cx+(v-x)*k*Z, zy=v=>cy-(v-y)*k*Z;
      return `<defs><clipPath id="gk-lens"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`+line(`M10 100H188M182 96L188 100 182 104M46 172V10M42 16L46 10 50 16`)+
        line(tail+up+curve(0,law.right,X,Y,90)+curve(0,law.right,X,v=>Y(-v),90),'s','style="stroke-width:1.8"')+`<circle cx="${X(2)}" cy="100" r="2.6" fill="${ink}"/>`+text(X(2),116,'F',mid+' font-style="italic"')+text(X(0)-8,114,'O',mid)+
        line(`M${X(0)} ${Y(1)}H186`,'s','stroke-dasharray="2 4"')+text(X(0)-9,Y(1)+4,'1',mid)+`<circle class="s" cx="${f(X(x))}" cy="${f(Y(y))}" r="8"/>`+line(`M${f(X(x)+7)} ${f(Y(y)-4)}L${cx-R+8} ${cy-26}`,'s','stroke-dasharray="1 3" style="stroke-width:.8"')+
        `<g clip-path="url(#gk-lens)"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/>${line(curve(0,law.right,zx,zy,700),'r')}${line(`M${cx-R} ${f(zy(1))}H${cx+R}M${cx-R} ${f(zy(0))}H${cx+R}`,'s','stroke-dasharray="4 4"')}</g><circle class="s" cx="${cx}" cy="${cy}" r="${R}" style="stroke-width:3"/>`+line(`M${cx+40} ${cy+40}L${cx+58} ${cy+58}`,'s','style="stroke-width:7;stroke-linecap:round"');
    }},
    'sx24-14':{w:330,h:176,t:0,tip:['拖动，换乙的出牌次序','Drag to change the order of play'],name:'甲依次出一三五七，乙的出牌次序可以换，下面的柱子记下试过的每种次序甲赢几轮',draw(t,now,m) {
      const all=law.orders, i=Math.round(t*(all.length-1)), p=all[i], X=k=>72+k*62;
      m.lo=Math.min(m.lo ?? i,i); m.hi=Math.max(m.hi ?? i,i);
      return text(28,32,'甲',mid)+text(28,84,'乙',mid)+p.map((v,k)=>card(X(k),6,2*k+1,2*k+1>v)+card(X(k),58,v,v>2*k+1)).join('')+
        all.map((q,k)=>{ const x=22+k*12, n=law.wins(q); return line(`M${x} 168h9`,'s',`style="stroke-width:${k===i?3:1}"`)+(k<m.lo || k>m.hi?'':Array.from({length:n},(_,j)=>`<rect x="${x+.5}" y="${157-j*11}" width="8" height="8" fill="${ink}"/>`).join('')); }).join('');
    }},
    'sx24-19':{w:320,h:112,t:0,tip:['拖动，换着删两项','Drag to remove a different pair'],name:'六个等间隔的点，删去其中两个，剩下四个点之间用弧线连着',draw(t) {
      const [i,j]=law.cuts[Math.round(t*14)], X=k=>35+k*50, left=[0,1,2,3,4,5].filter(k=>k!==i && k!==j);
      return line('M12 78H308')+left.slice(1).map((k,n)=>{ const a=X(left[n]), b=X(k); return line(`M${a} 70Q${(a+b)/2} ${70-(b-a)*.62} ${b} 70`,'r'); }).join('')+
        [0,1,2,3,4,5].map(k=>(left.includes(k)?`<circle cx="${X(k)}" cy="78" r="6" fill="${ink}"/>`:`<circle cx="${X(k)}" cy="78" r="6" fill="#fff" stroke="#999" stroke-dasharray="2 2"/>`)+text(X(k),104,`a<tspan dy="3" style="font-size:10px">${k+1}</tspan>`,mid+` font-style="italic"${left.includes(k)?'':' opacity=".35"'}`)).join('');
    }},
    'wl24-2':{w:330,h:172,t:0,tip:['拖动时间，看试管起落','Drag time and watch the tube bob'],name:'试管在水里上下起落，右边的曲线跟着描出来',draw(t,now,m) {
      const s=.5*t, y=law.bob(s), X=v=>128+v*380, Y=v=>84-v*46, top=30-y*22;
      m.hi=Math.max(m.hi ?? t,t);
      return `<path d="M8 74H96V160H8Z" fill="#ddd"/>`+line('M4 74H100')+`<path d="M44 ${f(top)}V${f(top+76)}A8 8 0 0 0 60 ${f(top+76)}V${f(top)}" fill="#fff" stroke="${ink}" stroke-width="2"/><path d="M45 ${f(top+62)}H59V${f(top+76)}A7 7 0 0 1 45 ${f(top+76)}Z" fill="#888"/>`+
        line('M128 160V12M124 18L128 12 132 18M128 84H326M320 80L326 84 320 88')+text(140,20,'y','font-style="italic"')+text(322,102,'t',mid+' font-style="italic"')+(m.hi?line(plot(u=>[X(u),Y(law.bob(u))],0,.5*m.hi,120),'s','style="stroke-width:1.8"'):'')+
        line(`M62 ${f(top+42)}H${f(X(s))}`,'s','stroke-dasharray="1 5" style="stroke-width:.8"')+`<circle cx="${f(X(s))}" cy="${f(Y(y))}" r="4" fill="${ink}"/>`;
    }},
    'wl24-4':{w:320,h:186,t:0,tip:['拖动小珠，沿铜丝走','Drag the bead along the wire'],name:'莫比乌斯环，一颗小珠沿着边缘的铜丝走，走过的地方描粗',draw(t) {
      const go=([x,y,z])=>[160+x*104,94+y*44-z*96], end=4*Math.PI*t, wire=(a,b,n)=>plot(u=>go(law.rimAt(u)),a,b,n), [x,y]=go(law.rimAt(end));
      const ribs=Array.from({length:60},(_,i)=>{ const u=i/60*2*Math.PI, a=go(law.rimAt(u)), b=go(law.rimAt(u+2*Math.PI)); return `M${a.map(f).join(' ')}L${b.map(f).join(' ')}`; }).join('');
      return `<ellipse cx="160" cy="92" rx="34" ry="17" fill="none" stroke="${ink}" stroke-dasharray="4 4"/>`+[-14,0,14].map(d=>line(`M${160+d} 44V${92+(d?4:8)}M${156+d} ${86+(d?4:8)}l4 6 4-6`,'s','style="stroke-width:1"')).join('')+
        line(ribs,'s','style="stroke:#bbb;stroke-width:1"')+line(wire(0,4*Math.PI,200),'s','style="stroke-width:1"')+(end?line(wire(0,end,160),'r','style="stroke-width:3.4"'):'')+`<circle cx="${f(x)}" cy="${f(y)}" r="6.5" fill="#fff" stroke="${ink}" stroke-width="3"/>`;
    }},
    'wl24-8':{w:340,h:176,t:0,tip:['拖动时间，两次一起扔','Drag time to throw both at once'],name:'两只沙包同时从 H 点抛出，每隔相同时间留下一个影子',draw(t,now,m) {
      const s=1.4*t, X=x=>22+x*31, Y=y=>158-y*42, n=Math.floor(s/.1+1e-6);
      m.hi=Math.max(m.hi ?? n,n);
      return line('M8 158H334')+line(`M22 158V${Y(1.4)}`,'s','style="stroke-width:3"')+text(11,Y(1.4)+22,'H',mid+' font-style="italic"')+line(`M22 ${f(Y(3.2))}H330`,'s','stroke-dasharray="2 6" style="stroke-width:.8"')+
        [6,7].map(v=>Array.from({length:m.hi+1},(_,i)=>{ const [x,y]=law.toss(v,i*.1); return `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="3" fill="${v===6?'#fff':'#999'}" stroke="${ink}" stroke-width=".8"/>`; }).join('')).join('')+
        [6,7].map(v=>{ const [x,y]=law.toss(v,s); return `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="6.5" fill="${v===6?'#fff':ink}" stroke="${ink}" stroke-width="2"/>`; }).join('')+[8.4,9.8].map((x,i)=>line(`M${f(X(x))} 158v5`)+text(X(x),175,`Q<tspan dy="3" style="font-size:10px">${i+1}</tspan>`,mid+' font-style="italic"')).join('');
    }},
    'hx24-6':{w:330,h:150,t:0,tip:['拖动，让它分解','Drag to decompose it'],name:'八个氮原子的分子，三个连成一串，五个围成一圈，可以拆成两两一对',draw(t) {
      const e=t*t*(3-2*t), ring=Array.from({length:5},(_,i)=>{ const a=(180+72*i)*D; return [222+38*Math.cos(a),76+38*Math.sin(a)]; }), from=[[64,44],[100,64],[138,96],...ring];
      const to=[[36,44],[70,44],[112,112],[146,112],[186,42],[220,42],[266,108],[300,108]], P=from.map((p,i)=>p.map((v,j)=>mix(v,to[i][j],e))), was=1-clamp(t/.3), now=clamp((t-.7)/.3);
      const bond=(i,j,n,o)=>{ if (o<=0) return ''; const [a,b]=[P[i],P[j]], k=Math.hypot(b[0]-a[0],b[1]-a[1]) || 1, u=[(b[1]-a[1])/k,(a[0]-b[0])/k]; return Array.from({length:n},(_,q)=>{ const d=(q-(n-1)/2)*4.6; return line(`M${f(a[0]+u[0]*d)} ${f(a[1]+u[1]*d)}L${f(b[0]+u[0]*d)} ${f(b[1]+u[1]*d)}`,'s',`style="stroke-width:1.8" opacity="${f(o)}"`); }).join(''); };
      return [[0,1,2],[1,2,2],[2,3,1],[3,4,1],[4,5,2],[5,6,1],[6,7,2],[7,3,1]].map(b=>bond(...b,was)).join('')+[[0,1],[2,3],[4,5],[6,7]].map(([i,j])=>bond(i,j,3,now)).join('')+P.map(p=>atom(p,11,'#444','N')).join('');
    }},
    'dl24-11':{w:330,h:250,t:0,tip:['拖动日期，看太阳当天走的路','Drag the date to move the sun’s path'],name:'躺着看到的整个天空，下方是南。虚线是春分那天太阳走的路，实线是拖到的那一天',draw(t) {
      const cx=165, cy=110, R=102, sun=law.tiltOf(t);
      const path=s=>{ const half=Math.acos(clamp(-Math.tan(42.4*D)*Math.tan(s*D),-1,1))/D/15; return plot(h=>{ const [x,y]=law.dome(42.4,h,s); return [cx+x*R,cy+y*R]; },12-half,12+half,80); };
      return `<circle class="s" cx="${cx}" cy="${cy}" r="${R}"/><circle cx="${cx}" cy="${cy}" r="3.4" fill="${ink}"/>`+text(cx,cy-10,'天空中心',mid)+line(path(0),'s',dash)+line(path(sun),'r')+text(cx,cy+R+16,'南',mid)+
        [3,5,7,9,11].map(n=>{ const a=mix(.07,.93,(30.4*(n-1)+1-80)/285); return a<.05?'':line(`M${f(a*330)} 246v4`)+text(a*330,242,n+'月',mid+' style="font-size:11px"'); }).join('');
    }},
    'sw24-10':{w:330,h:150,t:0,tip:['拖动，先转录，再改字母','Drag to transcribe, then edit'],name:'上面一条是模板链，下面的信使 RNA 从左往右一个个长出来，最后一段有一个字母被酶改掉',draw(t) {
      const s=law.template, X=i=>74+i*36, n=Math.min(6,Math.floor(t/.7*6+1e-6)), late=clamp((t-.78)/.12), pair={G:'C',T:'A',C:'G',A:'U'};
      const base=(x,y,c,dark)=>`<rect x="${x-13}" y="${y}" width="26" height="24" rx="4" fill="${dark?'#ddd':'#fff'}" stroke="${ink}"/>`+text(x,y+17,c,mid);
      return text(8,43,'模板链')+text(8,99,'mRNA')+line('M58 26H290M58 108H290')+[...s].map((c,i)=>base(X(i),26,c,true)).join('')+[...s].slice(0,n).map((c,i)=>line(`M${X(i)} 53v28`,'s','stroke-dasharray="2 4"')+base(X(i),84,!i && late>=1?'U':pair[c],false)).join('')+
        text(302,43,'5\'',mid)+text(40,24,'3\'',mid)+text(40,112,'5\'',mid)+text(302,99,'3\'',mid)+(t>.72?`<path d="M${X(0)-18} ${f(mix(150,112,late))}q18 -16 36 0v16h-36Z" fill="#999" stroke="${ink}"/>`+text(X(0)+24,144,'酶'):'');
    }}
  };

  // 2022 年上海卷
  Object.assign(law,{
    pair:x=>1/(x+1),
    // 正方体棱长为 1：A 在原点，B 在 x 轴，D 在 y 轴
    cube:{A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0],A1:[0,0,1],B1:[1,0,1],C1:[1,1,1],D1:[0,1,1],P:[.5,0,0],Q:[1,.5,0],R:[1,0,.5],S:[.5,1,0]},
    ball:k=>({x:k,y:k*k,r:2*Math.sqrt(Math.abs(k))}),
    // 五边形：P 和 OB 的夹角从 C 到 M，面积用顶点算
    turnP:t=>mix(Math.atan2(3*Math.sqrt(3),13),Math.PI/2,t),
    five:a=>{ const x=14*Math.cos(a), y=14*Math.sin(a), v=[[-10,0],[10,0],[x,y],[0,14],[-x,y]];
      return {v,area:v.reduce((n,[p,q],i)=>{ const [r,s]=v[(i+1)%5]; return n+p*s-r*q; },0)/2}; },
    // 往里收的螺旋：转 u 弧度以后离中心多远；路程过半就走了一半，速率不变
    coilR:u=>84-4.4*u,
    ski:(()=>{ const end=4.3*Math.PI, n=1200, way=[0]; for (let i=1;i<=n;i++) { const r=84-4.4*(i-.5)*end/n; way.push(way[i-1]+Math.hypot(r,4.4)*end/n); }
      return s=>{ const want=clamp(s)*way[n]; let i=way.findIndex(v=>v>=want); i=Math.max(1,i); return (i-1+(want-way[i-1])/(way[i]-way[i-1]))*end/n; }; })(),
    // 开伞以后的速度，单位是最后稳定的速度；阻力和它成正比
    fall:t=>1+2*Math.exp(-3.2*t),
    // 线框边长 1，磁场宽 2.4：只有一条边在磁场里才减速，速度减掉多少和走过多远成正比
    loop:(()=>{ const L=1, W=2.4, k=.36, dt=.002, xs=[-.7]; while (xs.at(-1)<W+L+.5) { const x=xs.at(-1), v=1-k*(clamp(x)+clamp(x-W)); xs.push(x+v*dt); }
      return {L,W,k,dt,xs,v:x=>1-k*(clamp(x)+clamp(x-W))}; })(),
    // 体表温度照原卷的曲线，屋里是 35℃
    skin:m=>m<40?mix(34.5,35.8,m/40):mix(35.8,36.6,(m-40)/40),
    // 农历几号，月亮在太阳东边多少度
    moonAt:d=>(d-1)*360/29.53
  });
  const SH22={
    'sxs22-12':{w:330,h:150,t:0,tip:['拖动上面的点','Drag the upper point'],name:'上下两条数轴刻度一样，上面的点是 x，连着下面的点 x+1 分之一，走过的地方描粗',draw(t,now,m) {
      const X=v=>42+v*90, x=3*t, y=law.pair(x), tick=h=>[0,1,2,3].map(n=>line(`M${X(n)} ${h}v-6`)+text(X(n),h+17,n,mid)).join('');
      m.lo=Math.min(m.lo ?? x,x); m.hi=Math.max(m.hi ?? x,x);
      return line('M30 40H324M318 36L324 40 318 44M30 112H324M318 108L324 112 318 116')+tick(40)+tick(112)+text(16,45,'x',mid+' font-style="italic"')+text(8,108,'1')+line('M4 112H20')+text(3,126,'x+1','style="font-size:11px"')+
        line(`M${f(X(m.lo))} 40H${f(X(m.hi))}M${f(X(law.pair(m.hi)))} 112H${f(X(law.pair(m.lo)))}`,'r','style="stroke-width:4"')+line(`M${f(X(x))} 40L${f(X(y))} 112`,'s',dash)+
        `<circle cx="${f(X(x))}" cy="40" r="6" fill="${ink}"/><circle cx="${f(X(y))}" cy="112" r="6" fill="#fff" stroke="${ink}" stroke-width="2"/>`;
    }},
    'sxs22-15':{w:320,h:236,t:.18,tip:['拖动，把正方体转个方向','Drag to turn the cube'],name:'可以转动的正方体，两条粗线是 A₁S 和 B₁D，虚线从 D₁ 连到 P、B、R、Q 四个点',draw(t) {
      const a=mix(-150,30,t)*D, b=20*D, go=([x,y,z])=>{ const u=x-.5, v=y-.5, w=z-.5, p=u*Math.cos(a)-v*Math.sin(a), q=u*Math.sin(a)+v*Math.cos(a); return [160+p*138,118-(w*Math.cos(b)+q*Math.sin(b))*138]; };
      const at=k=>go(law.cube[k]), join=(i,j)=>`M${at(i).map(f).join(' ')}L${at(j).map(f).join(' ')}`;
      return line(['AB','BC','CD','DA'].map(([i,j])=>join(i,j)+join(i+1,j+1)).join('')+['A','B','C','D'].map(k=>join(k,k+1)).join(''),'s','style="stroke-width:1"')+line(['P','B','R','Q'].map(k=>join('D1',k)).join(''),'s','stroke-dasharray="3 4" style="stroke-width:1.2"')+line(join('A1','S')+join('B1','D'),'r')+
        ['P','Q','R','B','S','A1','B1','D','D1'].map(k=>{ const [x,y]=at(k), dx=x-160, dy=y-118, n=Math.hypot(dx,dy) || 1; return `<circle cx="${f(x)}" cy="${f(y)}" r="${k==='D1'?5:3}" fill="${ink}"/>`+text(x+dx/n*13,y+dy/n*13+5,k[0]+(k[1]?'<tspan dy="3" style="font-size:10px">1</tspan>':''),mid+' font-style="italic"'); }).join('');
    }},
    'sxs22-16':{w:260,h:262,t:0,tip:['拖动，把直线往上推','Drag to push the line up'],name:'坐标平面上的一串圆，圆心沿抛物线往上排，一条横线可以上下移动',draw(t) {
      const k=3.5, X=x=>130+x*k, Y=y=>246-y*k, y=60*t;
      return line(`M20 ${Y(0)}H240M234 ${Y(0)-4}L240 ${Y(0)} 234 ${Y(0)+4}M130 260V6M126 12L130 6 134 12`,'s','style="stroke-width:1"')+text(240,Y(0)+15,'x',mid+' font-style="italic"')+text(142,14,'y',mid+' font-style="italic"')+
        [-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7].map(n=>{ const c=law.ball(n); return `<circle cx="${f(X(c.x))}" cy="${f(Y(c.y))}" r="${f(Math.max(1.6,c.r*k))}" class="s" ${n?'':`style="fill:${ink}"`}/>`; }).join('')+line(`M36 ${f(Y(y))}H224`,'r')+text(24,Y(y)-5,'l','font-style="italic"');
    }},
    'sxs22-19':{w:330,h:176,t:0,tip:['拖动点 P，沿着弧走','Drag P along the arc'],name:'左边是五边形，P、Q 两点在弧上对称地移动；右边的曲线记下走过的每个位置面积是大是小',draw(t,now,m) {
      const {v}=law.five(law.turnP(t)), X=x=>104+x*6.4, Y=y=>132-y*6.4, at=([x,y])=>`${f(X(x))} ${f(Y(y))}`, U=u=>226+u*92, V=u=>140-(law.five(law.turnP(u)).area-136)*1.1, h=3*Math.sqrt(3);
      m.lo=Math.min(m.lo ?? t,t); m.hi=Math.max(m.hi ?? t,t);
      return `<path class="f" d="M${v.map(at).join('L')}Z"/>`+line(`M${at([-10,0])}L${at([-13,h])}M${at([10,0])}L${at([13,h])}`)+line(`M${at([-13,h])}A${14*6.4} ${14*6.4} 0 0 1 ${at([13,h])}`,'s','style="stroke-width:1"')+
        [['A',[-10,0],0,17],['B',[10,0],0,17],['O',[0,0],0,17],['C',[13,h],11,4],['D',[-13,h],-11,4],['M',[0,14],0,-8]].map(([s,p,dx,dy])=>text(X(p[0])+dx,Y(p[1])+dy,s,mid+' font-style="italic"')).join('')+
        [[2,'P',11],[4,'Q',-11]].map(([i,s,dx])=>`<circle cx="${f(X(v[i][0]))}" cy="${f(Y(v[i][1]))}" r="5" fill="${ink}"/>`+(t<.9?text(X(v[i][0])+dx,Y(v[i][1])-8,s,mid+' font-style="italic"'):'')).join('')+
        line('M226 152V14M222 20L226 14 230 20M226 152H324M318 148L324 152 318 156')+text(236,20,'面积')+(m.hi>m.lo?line(plot(u=>[U(u),V(u)],m.lo,m.hi,60),'s','style="stroke-width:1.8"'):'')+`<circle cx="${f(U(t))}" cy="${f(V(t))}" r="4.5" fill="${ink}"/>`;
    }},
    'wls22-6':{w:300,h:196,t:0,tip:['拖动，让他滑进去','Drag to let the skier glide in'],name:'从外往里收的雪道，隔相同时间留下一个箭头，箭头长短表示快慢',draw(t) {
      const at=u=>{ const r=law.coilR(u), a=-2.5+u; return [150+r*Math.cos(a),98+r*Math.sin(a)]; }, end=4.3*Math.PI, N=22, n=Math.floor(t*N+1e-6);
      const arrow=(s,wide)=>{ const u=law.ski(s), [x,y]=at(u), [p,q]=at(u+.01), a=Math.atan2(q-y,p-x)/D; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" opacity="${wide?1:.45}">${line('M0 0H26M20 -4L26 0 20 4','s',`style="stroke-width:${wide?2.6:1.4}"`)}<circle r="${wide?5:2.4}" fill="${ink}"/></g>`; };
      return line(plot(at,0,end,220),'s','style="stroke-width:1;stroke:#999"')+Array.from({length:n+1},(_,i)=>arrow(i/N,false)).join('')+arrow(t,true);
    }},
    'wls22-11':{w:300,h:216,t:0,tip:['拖动时间，看它往下落','Drag time and watch it fall'],name:'返回舱挂在降落伞下面，往上的箭头是阻力，往下的箭头是重力，左边的刻度跟着往上走',draw(t) {
      const v=law.fall(t), far=2*(1-Math.exp(-3.2*t))/3.2+t, off=(far*190)%24, x=164;
      return line(Array.from({length:9},(_,i)=>`M20 ${f(i*24+24-off)}h${i%2?12:12}`).join(''))+line('M20 0V216')+
        `<path class="f" d="M${x-46} 74Q${x-44} 34 ${x} 34T${x+46} 74Q${x+34} 66 ${x+23} 74Q${x+12} 66 ${x} 74Q${x-12} 66 ${x-23} 74Q${x-34} 66 ${x-46} 74Z"/>`+line(`M${x-46} 74L${x-8} 118M${x-23} 74L${x-4} 118M${x+23} 74L${x+4} 118M${x+46} 74L${x+8} 118`,'s','style="stroke-width:1"')+
        `<path d="M${x-9} 118H${x+9}L${x+17} 144Q${x} 152 ${x-17} 144Z" fill="#888" stroke="${ink}" stroke-width="2"/>`+
        line(`M${x+62} 132V${f(132-36*v)}M${x+57} ${f(140-36*v)}L${x+62} ${f(132-36*v)} ${x+67} ${f(140-36*v)}M${x+62} 136V172M${x+57} 164L${x+62} 172 ${x+67} 164`,'r')+text(x+72,Math.max(20,132-18*v),'阻力')+text(x+72,162,'重力');
    }},
    'wls22-12':{w:330,h:172,t:0,tip:['拖动时间，看线框穿过去','Drag time to slide the loop through'],name:'线框从左往右穿过一段磁场，下面隔相同时间记一次前沿的位置',draw(t) {
      const {W,xs}=law.loop, last=xs.length-1, k=50, X=x=>112+x*k, i=Math.round(t*last), x=xs[i], gap=100, n=Math.floor(i/gap);
      const cross=(a,b)=>`M${a-4} ${b-4}l8 8M${a+4} ${b-4}l-8 8`;
      return line(`M${X(0)} 8V120M${X(W)} 8V120`,'s','stroke-dasharray="6 5"')+line([22,48,74,100].flatMap(b=>[18,44,70,96].map(a=>cross(X(0)+a+3,b))).join(''),'s','style="stroke-width:1;stroke:#999"')+
        `<rect x="${f(X(x-1))}" y="36" width="${k}" height="${k}" fill="none" stroke="${ink}" stroke-width="4"/>`+line(`M20 146H324`)+Array.from({length:n+1},(_,j)=>line(`M${f(X(xs[j*gap]))} 146v-10`)).join('')+`<circle cx="${f(X(x))}" cy="146" r="4" fill="${ink}"/>`+line(`M${f(X(x))} 90V140`,'s','stroke-dasharray="2 4" style="stroke-width:.8"');
    }},
    'hxs22-16':{w:330,h:168,t:0,tip:['拖动，把冰面上的水收进杯子','Drag to gather the water into the cup'],name:'一大片冰面，上面薄薄一层水可以全部收进旁边的纸杯里',draw(t) {
      const e=clamp(t), at=(u,v)=>[16+u*170+v*52,136-v*74], q=(a,b,c,d)=>`M${[at(a,c),at(b,c),at(b,d),at(a,d)].map(p=>p.map(f).join(' ')).join('L')}Z`, rise=62*.1*e, wx=y=>17+(146-y)*.075;
      return `<path d="${q(0,1,0,1)}" fill="#fff" stroke="${ink}" stroke-width="2"/>`+(e<1?`<path d="${q(e,1,0,1)}" fill="url(#gk-wet)"/><defs><pattern id="gk-wet" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4q2 -2 4 0t4 0" fill="none" stroke="#777"/></pattern></defs>`:'')+line(`M${at(e,0).map(f).join(' ')}L${at(e,1).map(f).join(' ')}`,'r')+
        `<g transform="translate(${f(at(.55,.3)[0])} ${f(at(.55,.3)[1])})"><circle cy="-30" r="4" fill="${ink}"/>${line('M0 -26L-3 -12 4 0M-3 -12L-9 -1M0 -22L9 -17M0 -22L-9 -18','s','style="stroke-width:2.6;stroke-linecap:round"')}</g>`+
        (e>0?`<path d="M${f(284-wx(146-rise))} ${f(146-rise)}H${f(284+wx(146-rise))}L301 146H267Z" fill="#777"/>`:'')+line('M262 78L267 146H301L306 78Z')+line('M260 78H308','s','style="stroke-width:3"')+text(284,163,'纸杯',mid)+text(100,158,'冰面',mid);
    }},
    'sws22-17':{w:330,h:176,t:0,tip:['拖动时间','Drag the time'],name:'一个人坐在屋里，身上的箭头表示热往里进还是往外散，越长越多；下面是时间，单位分钟',draw(t) {
      const d=law.skin(80*t)-35, n=22*d, cx=165, cy=78, ring=Array.from({length:14},(_,i)=>{ const a=(i/14*360-90)*D, p=r=>[cx+r*1.05*Math.cos(a),cy+r*Math.sin(a)], [x,y]=p(52), [u,v]=p(52+Math.abs(n)); if (Math.abs(n)<1) return ''; const [bx,by]=n>0?[u,v]:[x,y], s=n>0?1:-1, h=g=>`${f(bx-s*6*Math.cos(a+g))} ${f(by-s*6*Math.sin(a+g))}`; return `M${f(x)} ${f(y)}L${f(u)} ${f(v)}M${h(.5)}L${f(bx)} ${f(by)} ${h(-.5)}`; }).join('');
      return `<g fill="${ink}"><circle cx="${cx}" cy="56" r="15"/><path d="M${cx-29} 114Q${cx-29} 77 ${cx} 77T${cx+29} 114Q${cx} 122 ${cx-29} 114Z"/></g>`+line(ring,'r','style="stroke-width:2"')+text(20,26,'室温 35℃')+
        [0,20,40,60,80].map(v=>line(`M${f(mix(.07,.93,v/80)*330)} 172v5`)+text(mix(.07,.93,v/80)*330,168,v,mid+' style="font-size:12px"')).join('');
    }},
    'dls22-19':{w:330,h:206,t:0,tip:['拖动日子，让月亮绕着地球走','Drag the date to move the Moon'],name:'从北极上空往下看：中间是地球，弯箭头是自转方向，右边远处是太阳，月亮绕着地球走，底下是农历日子',draw(t) {
      const d=mix(1,30,t), a=-law.moonAt(d)*D, cx=130, cy=92, R=70, mx=cx+R*Math.cos(a), my=cy+R*Math.sin(a), half=(x,y,r)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fff" stroke="${ink}" stroke-width="2"/><path d="M${f(x)} ${f(y-r)}A${r} ${r} 0 0 0 ${f(x)} ${f(y+r)}Z" fill="${ink}"/>`;
      return `<circle class="s" cx="${cx}" cy="${cy}" r="${R}" stroke-dasharray="4 5" style="stroke-width:1"/>`+half(cx,cy,20)+line(`M${cx+30} ${cy+8}A31 31 0 0 0 ${cx+22} ${cy-22}M${cx+30} ${cy-20}L${cx+22} ${cy-22} ${cx+21} ${cy-13}`,'s','style="stroke-width:1.6"')+half(mx,my,9)+
        line([30,72,114,156].map(y=>`M316 ${y}H262M269 ${y-4}L262 ${y} 269 ${y+4}`).join(''),'s','style="stroke-width:1"')+text(290,20,'太阳光',mid)+text(cx,cy+40,'地球',mid+' style="font-size:12px"')+
        [[1,'初一'],[8,'初八'],[15,'十五'],[23,'廿三'],[30,'三十']].map(([n,s])=>{ const x=mix(.07,.93,(n-1)/29)*330; return line(`M${f(x)} 202v5`)+text(x,198,s,mid+' style="font-size:12px"'); }).join('');
    }}
  };

  // 2023 年上海卷
  Object.assign(law,{
    // 坡高 4 米，坡角 θ（弧度）：一共费多少体力
    climb23:a=>4*(1.025-Math.cos(a))/Math.sin(a), slopeAt:t=>mix(5,50,t)*D,
    // 边长 1 的正方形以 BC 为轴翻转 p 弧度，A 到对面两个顶点有多远
    hinge:p=>Math.sqrt(2-Math.sqrt(3)*Math.cos(p)),
    // sin x 在一段上的最小值
    low:(a,b)=>{ const k=Math.ceil((a-1.5*Math.PI)/(2*Math.PI)); return 1.5*Math.PI+2*Math.PI*k<=b?-1:Math.min(Math.sin(a),Math.sin(b)); },
    // 自相关：椭圆长半轴 1、短半轴 0.6，M 在长轴的延长线上，最近和最远乘起来刚好是 1；双曲线取右支
    near23:Math.SQRT2-1, oval:u=>[-Math.cos(u),.6*Math.sin(u)], horn:u=>[Math.cosh(u),.7*Math.sinh(u)],
    // 电场：c 是 0 时均匀，越大散得越开
    spread:(c,x,y)=>{ const r=Math.hypot(c*x,1+c*y)**3; return [c*x/r,(1+c*y)/r]; },
    // 箱子停下，平移的那份动能变成分子乱撞的动能
    jolt:(u,v)=>Math.hypot(u,v),
    // 过了 e 个电子：左边出几个 N₂，右边出几个 H₂
    gas:e=>({n:Math.floor(e/6+1e-9),h:Math.floor(e/2+1e-9)}),
    nectar:t=>mix(25,21,t),
    // 飞了 n 小时：上海几点、纽约几点（都从 1 月 5 日零点算起）
    fly:n=>({sh:11.5+n,ny:11.5+n-13})
  });
  const SH23={
    'sxs23-11':{w:330,h:190,t:.7,tip:['拖动，换一个坡度','Drag to change the slope'],name:'一段斜坡，坡顶高度不变，坡越平路越长。下面的曲线记下走过的每个坡度要花多少体力',draw(t,now,m) {
      const a=law.slopeAt(t), k=6.6, x1=322, x0=x1-4/Math.tan(a)*k, X=u=>30+u*280, Y=u=>172-(law.climb23(law.slopeAt(u))-.75)*72;
      m.lo=Math.min(m.lo ?? t,t); m.hi=Math.max(m.hi ?? t,t);
      return `<path class="f" d="M${f(x0)} 50L${x1} ${f(50-4*k)}V50Z"/>`+line('M4 50H326','s','style="stroke-width:1.2"')+text(x0-9,46,'θ',mid+' font-style="italic"')+
        `<g transform="translate(${f(mix(x0,x1,.42))} ${f(50-4*k*.42)})"><circle cy="-20" r="3.4" fill="${ink}"/>${line('M0 -16V-8L-4 0M0 -8L4 -1M-5 -11L0 -14 5 -10','s','style="stroke-width:2;stroke-linecap:round"')}</g>`+
        line('M20 176V78M16 84L20 78 24 84M20 176H322M316 172L322 176 316 180')+text(30,88,'体力')+text(314,170,'θ',mid+' font-style="italic"')+
        (m.hi>m.lo?line(plot(u=>[X(u),Y(u)],m.lo,m.hi,90),'s','style="stroke-width:1.8"'):'')+line(`M${f(X(t))} 176V${f(Y(t))}`,'s','stroke-dasharray="2 4" style="stroke-width:.8"')+`<circle cx="${f(X(t))}" cy="${f(Y(t))}" r="4.5" fill="${ink}"/>`;
    }},
    'sxs23-12':{w:330,h:210,t:.5,tip:['拖动，让正方形绕着 BC 翻','Drag to swing the square about BC'],name:'正三角形 ABC 不动，一个正方形以 BC 为轴翻转，虚线从 A 连到正方形的另外两个顶点。右边两根棍子比 AB 和虚线的长短',draw(t) {
      const p=2*Math.PI*t, yaw=28*D, tilt=24*D, go=([x,y,z])=>{ const u=x*Math.cos(yaw)-y*Math.sin(yaw), v=x*Math.sin(yaw)+y*Math.cos(yaw); return [128+u*82,106-(z*Math.cos(tilt)+v*Math.sin(tilt))*82]; };
      const V={A:[0,-Math.sqrt(3)/2,0],B:[-.5,0,0],C:[.5,0,0]}, far=x=>[x,-Math.cos(p),Math.sin(p)], j=(...v)=>'M'+v.map(q=>go(q).map(f).join(' ')).join('L');
      return `<path d="${j(V.B,V.C,far(.5),far(-.5))}Z" fill="#999" fill-opacity=".35" stroke="${ink}" stroke-width="1.6"/>`+line(j(V.A,V.B,V.C)+'Z','r')+line(j(V.A,far(.5))+j(V.A,far(-.5)),'s',dash)+
        [['A',0,17],['B',-11,5],['C',12,5]].map(([k,dx,dy])=>{ const [x,y]=go(V[k]); return text(x+dx,y+dy,k,mid+' font-style="italic"'); }).join('')+
        line('M276 196H318','s','style="stroke-width:1"')+line(`M286 196V${f(196-74)}`,'r','style="stroke-width:4"')+line(`M308 196V${f(196-74*law.hinge(p))}`,'s','stroke-dasharray="6 4" style="stroke-width:3"')+text(286,209,'AB',mid+' style="font-size:11px"')+text(309,209,'虚线',mid+' style="font-size:11px"');
    }},
    'sxs23-15':{w:330,h:150,t:.12,tip:['拖动 a','Drag a'],name:'正弦曲线，从 a 到 2a 描粗，从 2a 到 3a 用虚线描粗，各自最低的地方有一个点',draw(t) {
      const a=mix(.3,3.4,t), X=x=>14+x*29.5, Y=y=>74-y*50, at=x=>[X(x),Y(Math.sin(x))], bottom=(p,q)=>{ const v=law.low(p,q), x=v===-1?1.5*Math.PI+2*Math.PI*Math.ceil((p-1.5*Math.PI)/(2*Math.PI)):Math.sin(p)<Math.sin(q)?p:q; return [X(x),Y(v)]; };
      const [u,v]=[bottom(a,2*a),bottom(2*a,3*a)];
      return line('M4 74H326M320 70L326 74 320 78M14 140V10M10 16L14 10 18 16','s','style="stroke-width:1"')+line(plot(at,0,10.4,200),'s','style="stroke-width:1;stroke:#999"')+line(plot(at,a,2*a,80),'r','style="stroke-width:4"')+line(plot(at,2*a,3*a,80),'r','stroke-dasharray="7 4" style="stroke-width:4"')+
        line([1,2,3].map(n=>`M${f(X(n*a))} 69v10`).join(''))+[1,2,3].map(n=>text(X(n*a),146,(n>1?n:'')+'a',mid+' font-style="italic"')+line(`M${f(X(n*a))} 80V132`,'s','stroke-dasharray="1 5" style="stroke-width:.8"')).join('')+
        `<circle cx="${f(u[0])}" cy="${f(u[1])}" r="6" fill="${ink}"/><circle cx="${f(v[0])}" cy="${f(v[1])}" r="6" fill="#fff" stroke="${ink}" stroke-width="2"/>`;
    }},
    'sxs23-16':{w:330,h:176,t:0,tip:['拖动，让 P 沿着曲线走','Drag P along the curves'],name:'左边是椭圆，右边是双曲线的一支，P 沿着曲线走。以 M 为圆心的虚线圆，半径是 PM 的倒数，Q 要在圆和曲线都经过的地方找',draw(t) {
      const box=(id,x,at,M,s,cx,cy,from,to,u)=>{ const G=([p,q])=>[cx+p*s,cy-q*s], P=at(u), d=Math.hypot(P[0]-M[0],P[1]-M[1]), [mx,my]=G(M), [px,py]=G(P);
        return `<defs><clipPath id="gk-self${id}"><rect x="${x}" y="4" width="158" height="168"/></clipPath></defs><g clip-path="url(#gk-self${id})">`+line(plot(v=>G(at(v)),from,to,120),'s','style="stroke-width:2"')+`<circle cx="${f(mx)}" cy="${f(my)}" r="${f(s/d)}" fill="none" stroke="${ink}" ${dash}/>`+line(`M${f(mx)} ${f(my)}L${f(px)} ${f(py)}`,'s','style="stroke-width:1"')+
          `<circle cx="${f(mx)}" cy="${f(my)}" r="3" fill="${ink}"/><circle cx="${f(px)}" cy="${f(py)}" r="6" fill="${ink}"/>`+text(mx-9,my+16,'M',mid+' font-style="italic"')+text(px+11,py-7,'P',mid+' font-style="italic"')+`</g><rect class="s" x="${x}" y="4" width="158" height="168" style="stroke-width:.8"/>`; };
      return box(1,4,law.oval,[-1-law.near23,0],33,102,88,0,2*Math.PI,mix(0,2*Math.PI,t))+box(2,168,law.horn,[.7,0],33,176,88,-2.6,2.6,mix(.2,1.86,t));
    }},
    'wls23-11':{w:300,h:200,t:0,tip:['拖动，让电场线慢慢散开','Drag to let the field lines spread'],name:'三个电荷连成倒着的三角形，放在竖直向上的电场里，每个电荷上的箭头是它受的力，电场线可以从平行变成散开',draw(t) {
      const c=.42*t, G=([x,y])=>[150+x*74,92-y*74], q=[[-.5,.43,1],[.5,.43,1],[0,-.43,-2]], lines=[-1.5,-1,-.5,0,.5,1,1.5].map(x=>[-1.2,1.2].map(y=>G([x*(1+c*y),y]).map(f).join(' ')));
      return line(lines.map(([a,b])=>`M${a}L${b}`).join(''),'s','style="stroke-width:1;stroke:#999"')+line('M'+q.map(p=>G(p).map(f).join(' ')).join('L')+'Z','s','style="stroke-width:2"')+
        q.map(([x,y,n])=>{ const [u,v]=law.spread(c,x,y), [a,b]=G([x,y]), dx=u*n*20, dy=-v*n*20, k=Math.hypot(dx,dy), nx=dx/k, ny=dy/k, ex=a+dx+10*nx, ey=b+dy+10*ny;
          return line(`M${f(a)} ${f(b)}L${f(ex)} ${f(ey)}M${f(ex-7*nx-4*ny)} ${f(ey-7*ny+4*nx)}L${f(ex)} ${f(ey)} ${f(ex-7*nx+4*ny)} ${f(ey-7*ny-4*nx)}`,'r')+`<circle cx="${f(a)}" cy="${f(b)}" r="10" fill="#fff" stroke="${ink}" stroke-width="1.6"/>`+text(a,b+4,n>0?'+q':'−2q',mid+' style="font-size:10px"'); }).join('');
    }},
    'wls23-13':{w:330,h:150,t:0,tip:['拖动时间，看箱子停下来','Drag time and watch the box stop'],name:'一箱气体往右平移，走到半路突然停住。每个小点是一个分子，后面拖着的线是它刚走过的路',draw(t) {
      const stop=.42, u=1, v=1.25, hot=law.jolt(u,v), go=s=>s<stop?s*u:stop*u+(s-stop)*hot, X=s=>14+Math.min(s,stop)*v*230, W=118, H=100, fold=x=>{ const m=((x%2)+2)%2; return m>1?2-m:m; };
      const dots=Array.from({length:16},(_,i)=>{ const a=i*2.4+.5, p=(i*.7549+.1)%1, q=(i*.5698+.3)%1, at=s=>[X(t)+8+(W-16)*fold(p+go(s)*2.1*Math.cos(a)),28+(H-16)*fold(q+go(s)*2.5*Math.sin(a))], s0=Math.max(0,t-.055);
        const way=Array.from({length:7},(_,n)=>at(mix(s0,t,n/6)).map(f).join(' ')), [x,y]=at(t); return line('M'+way.join('L'),'s','style="stroke-width:1.2;stroke:#888"')+`<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="${ink}"/>`; }).join('');
      return line('M4 128H326')+`<rect x="${f(X(t))}" y="20" width="${W}" height="${H}" fill="none" stroke="${ink}" stroke-width="4"/>`+[22,W-22].map(d=>`<circle cx="${f(X(t)+d)}" cy="124" r="5" fill="#fff" stroke="${ink}" stroke-width="2"/>`).join('')+dots+(t<stop?line(`M${f(X(t)+W+10)} 70h26m-7 -5l7 5 -7 5`,'r'):'');
    }},
    'hxs23-18':{w:330,h:186,t:0,tip:['拖动，让电子一个个过去','Drag to push the electrons across'],name:'左右两个电极，电子从左边沿导线走到右边，两头各用一支倒扣的管子收集气泡',draw(t) {
      const e=12*t, {n,h}=law.gas(e), tube=(x,k,s)=>line(`M${x-19} 150V44A19 19 0 0 1 ${x+19} 44V150`)+Array.from({length:k},(_,i)=>`<circle cx="${x}" cy="${40+i*18}" r="8" fill="#fff" stroke="${ink}" stroke-width="1.6"/>`).join('')+text(x,180,s,mid);
      const on=Array.from({length:12},(_,i)=>{ const p=clamp(e-i), x=mix(108,222,p); return p>0 && p<1?`<circle cx="${f(x)}" cy="14" r="6" fill="${ink}"/>`:''; }).join('');
      return `<path class="f" d="M14 92H316V162H14Z"/>`+line('M14 60V162H316V60')+tube(70,n,'N₂')+tube(260,h,'H₂')+line('M108 14H222M108 14V140M222 14V140','s','style="stroke-width:1.4"')+[108,222].map(x=>`<rect x="${x-5}" y="100" width="10" height="46" fill="#bbb" stroke="${ink}"/>`).join('')+on+text(108,180,'M',mid)+text(222,180,'N',mid)+text(165,34,'e⁻ →',mid);
    }},
    'sws23-1':{w:330,h:178,t:0,tip:['拖动，让天气一年年变暖','Drag to warm the years'],name:'三朵一样的花，花筒底下有蜜，三只熊蜂的长口器一只比一只长。拖动时花筒慢慢变浅',draw(t) {
      const L=law.nectar(t), k=4, base=166, mouth=base-L*k;
      return [[60,19],[165,22],[270,25]].map(([x,n])=>{ const tip=Math.max(base-3,0), deep=Math.min(n*k,L*k-3), head=mouth-(n*k-deep);
        return line(`M${x-32} ${f(mouth-10)}Q${x-10} ${f(mouth)} ${x-8} ${f(mouth+12)}V${base-6}Q${x-8} ${base} ${x} ${base}T${x+8} ${base-6}V${f(mouth+12)}Q${x+10} ${f(mouth)} ${x+32} ${f(mouth-10)}`)+`<path d="M${x-7} ${base-9}H${x+7}Q${x+7} ${base-1} ${x} ${base-1}T${x-7} ${base-9}Z" fill="#777"/>`+
          line(`M${x} ${f(head)}V${f(head+n*k)}`,'r','style="stroke-width:2"')+`<g transform="translate(${x} ${f(head-12)})"><ellipse cy="-12" rx="13" ry="16" fill="#fff" stroke="${ink}" stroke-width="2"/><path d="M-12 -8H12M-12 -15H12" stroke="${ink}" stroke-width="5"/><circle cy="6" r="7" fill="${ink}"/><path d="M-12 -16Q-32 -28 -30 -12T-11 -10M12 -16Q32 -28 30 -12T11 -10" fill="#fff" fill-opacity=".7" stroke="${ink}"/></g>`; }).join('')+line(`M8 ${base}H322`,'s','style="stroke-width:1"');
    }},
    'dls23-1':{w:330,h:226,t:0,tip:['拖动，让飞机飞十五个小时','Drag through the fifteen-hour flight'],name:'从北极上空往下看，地球逆时针转，外圈是不动的二十四小时刻度，右边是太阳。上海和纽约跟着地球转，飞机从上海飞向纽约',draw(t) {
      const n=15*t, {sh,ny}=law.fly(n), cx=160, cy=112, at=(h,r)=>{ const a=(h-12)*15*D; return [cx+r*Math.cos(a),cy-r*Math.sin(a)]; }, xy=(h,r)=>at(h,r).map(f).join(' ');
      const [px,py]=at(sh+11*t,mix(66,66,t)-34*Math.sin(Math.PI*t));
      return `<circle class="s" cx="${cx}" cy="${cy}" r="70"/><path d="M${cx} ${cy-70}A70 70 0 0 0 ${cx} ${cy+70}Z" fill="#ccc"/>`+line(Array.from({length:24},(_,h)=>`M${xy(h,82)}L${xy(h,h%6?87:92)}`).join(''))+
        [[0,'0点'],[6,'6点'],[12,'12点'],[18,'18点']].map(([h,s])=>{ const [x,y]=at(h,h%12?102:112); return text(x,y+5,s,mid+' style="font-size:12px"'); }).join('')+line([84,140].map(y=>`M326 ${y}H296M303 ${y-4}L296 ${y} 303 ${y+4}`).join(''),'s','style="stroke-width:1"')+text(311,76,'太阳',mid+' style="font-size:12px"')+
        [[sh,'上海'],[ny,'纽约']].map(([h,s])=>{ const [x,y]=at(h,41); return line(`M${cx} ${cy}L${xy(h,80)}`,'r')+`<circle cx="${f(at(h,70)[0])}" cy="${f(at(h,70)[1])}" r="5" fill="${ink}"/><rect x="${f(x-15)}" y="${f(y-9)}" width="30" height="17" rx="3" fill="#fff"/>`+text(x,y+4,s,mid+' style="font-size:12px"'); }).join('')+
        `<circle cx="${f(px)}" cy="${f(py)}" r="7" fill="#fff" stroke="${ink}" stroke-width="2"/><path d="M${f(px-4)} ${f(py)}H${f(px+4)}M${f(px)} ${f(py-4)}V${f(py+4)}" stroke="${ink}" stroke-width="2"/>`;
    }}
  };

  const LABS={
    sx4:{w:300,h:172,t:0,tip:['拖动竖线','Drag the upright line'],name:'水库剖面，竖线把斜坡改成直壁',draw(t) {
      const k=1.25, x0=24, y0=26, y1=134, X=a=>x0+a*k, w=law.block(t), at=(w-140)/40, cut=clamp(at), y=mix(y1,y0,cut);
      const upper=w<180?`M${X(w)} ${y0}H${X(180)}L${f(X(Math.max(w,140)))} ${f(y)}Z`:'';
      const lower=w>140?`M${X(140)} ${y1}H${X(w)}V${f(y)}${w>180?`H${X(180)}`:''}Z`:'';
      return line(`M${x0} ${y0}H${X(180)}L${X(140)} ${y1}H${x0}Z`,'f')+
        (upper?`<path d="${upper}" fill="#777"/>`:'')+(lower?`<path d="${lower}" fill="url(#gk-dots)" stroke="${ink}" stroke-dasharray="2 3"/>`:'')+
        `<defs><pattern id="gk-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#777"/></pattern></defs>`+
        line(`M${f(X(w))} ${y0-10}V${y1+10}`,'r')+
        line(`M${X(130)} ${y1+16}H${X(190)}`+Array.from({length:7},(_,i)=>`M${X(130+10*i)} ${y1+16}v${i===1||i===5?-8:-4}`).join(''))+
        text(X(140),y1+31,'140',mid)+text(X(180),y1+31,'180',mid)+text(x0+12,18,'157.5 m')+text(x0+12,y1+18,'148.5 m')+text(X(190)+6,y1+20,'km²');
    }},
    // 从 0 到 0.93 的全景一路放大到 0.1 附近。全景右端 a、c 会再交叉一次，光看远处会看错
    sx7:{w:320,h:182,t:0,tip:['拖动，朝 x = 0.1 放大','Drag to zoom in on x = 0.1'],name:'三条函数曲线，可以朝 x 等于 0.1 的地方放大',draw(t) {
      const x0=.1, y0=.1085, kx=300*30**t, ky=60*150**t, cx=mix(50,165,t), cy=mix(145,86,t), X=x=>cx+(x-x0)*kx, Y=y=>cy-(y-y0)*ky;
      const from=Math.max(0,x0+(20-cx)/kx), to=Math.min(.985,x0+(312-cx)/kx), style=['','stroke-dasharray="7 4"','stroke-dasharray="1.5 3.5"'];
      const O=[X(0),Y(0)], keys=['a','b','c'];
      return `<defs><clipPath id="gk-zoom"><rect x="8" y="6" width="306" height="158"/></clipPath></defs><g clip-path="url(#gk-zoom)">`+
        line(`M${f(O[0])} 6V164M8 ${f(O[1])}H314`)+line(`M${f(cx)} ${f(Y(law.trio(x0).b))}V164`,'s','stroke-dasharray="2 4" style="stroke-width:.9"')+
        keys.map((k,i)=>line(plot(x=>[X(x),Y(law.trio(x)[k])],from,to,160),'s',style[i]+' style="stroke-width:1.8"')).join('')+
        keys.map(k=>`<circle cx="${f(cx)}" cy="${f(Y(law.trio(x0)[k]))}" r="${f(mix(2,3,t))}" fill="${ink}"/>`).join('')+'</g>'+
        text(cx,179,'0.1',mid)+
        ['y = xeˣ','y = x/(1−x)','y = −ln(1−x)'].map((s,i)=>line(`M14 ${20+i*19}h26`,'s',style[i]+' style="stroke-width:1.8"')+text(47,25+i*19,s)).join('');
    }},
    sx8:{w:330,h:176,t:.3,tip:['拖动侧棱，描出体积的曲线','Drag the edge to trace the volume'],name:'球内的正四棱锥，右边描出体积随侧棱变化的曲线',draw(t,now,m) {
      const P=window.GAOKAO_PRAY, X=u=>188+u*118, y=n=>154-n*6, at=u=>[X(u),y(P.volume(law.edge(u)))];
      // 只画拖到过的那一段，没去过的地方不替他画
      m.lo=Math.min(m.lo ?? t,t); m.hi=Math.max(m.hi ?? t,t);
      return P.solid([t])+axes(172,154,322,8)+line(Array.from({length:7},(_,i)=>`M172 ${y(3*i+3)}h4`).join(''))+
        [3,4,5].map(l=>{ const u=(l-3)/(law.edge(1)-3); return line(`M${f(X(u))} 154v-4`)+text(X(u),171,l,mid); }).join('')+text(154,18,'V','font-style="italic"')+text(320,171,'l',mid+' font-style="italic"')+text(182,18,'每格 3')+
        (m.hi>m.lo?line(plot(at,m.lo,m.hi,80),'r'):'')+line(`M${f(X(t))} 154V${f(at(t)[1])}`,'s','stroke-dasharray="2 4"')+`<circle cx="${f(X(t))}" cy="${f(at(t)[1])}" r="3.5" fill="${ink}"/>`;
    }},
    sx12:{w:320,h:170,t:.5,tip:['拖动，换一条也符合条件的 f(x)','Drag for another f(x) that fits'],name:'一条满足题目条件的函数曲线',draw(t) {
      const g=law.wave(t), X=x=>86+x*46, Y=y=>86-y*32;
      return line(`M8 86H312M306 82L312 86 306 90M86 164V8M82 14L86 8 90 14`)+
        [-1,1,2,3,4].map(n=>line(`M${X(n)} 83v6`)+text(X(n),102,String(n).replace('-','−'),mid)).join('')+text(76,101,'O',mid)+text(304,78,'x','font-style="italic"')+
        line(plot(x=>[X(x),Y(g(x))],-1.6,4.7,200),'r')+
        [-1,-.5,0,2,4].map(x=>`<circle cx="${X(x)}" cy="${f(Y(g(x)))}" r="3" fill="${ink}"/>`).join('');
    }},
    wl1:{w:330,h:158,t:0,tip:['拖动，把箱子搬过去','Drag to move the crate'],name:'箱子先从二楼升到四楼，再沿圆形廊道走到对面',draw(t) {
      const {up,turn}=law.haul(t), k=10, base=140, y=n=>base-n*k, cx=264, cy=82, r=44;
      const at=[cx-r*Math.cos(turn),cy-r*Math.sin(turn)], box=(x,y)=>`<rect x="${f(x-6)}" y="${f(y-6)}" width="12" height="12" fill="${ink}"/>`;
      const g=u=>[110+u*70,base-law.haul(u).up*17];
      return line([0,3.4,6.1,8.8,11.5].map(n=>`M12 ${f(y(n))}H80`).join('')+`M12 ${y(11.5)}V${base}M80 ${y(11.5)}V${base}`)+
        ['一','二','三','四'].map((s,i)=>text(16,y([0,3.4,6.1,8.8][i])-6,s+'楼')).join('')+box(64,y(3.4+up)-6)+
        axes(110,base,190,26)+text(98,34,'W',mid+' font-style="italic"')+text(150,157,'时间',mid)+(t?line(plot(g,0,t,60),'r'):'')+`<circle cx="${f(g(t)[0])}" cy="${f(g(t)[1])}" r="3.5" fill="${ink}"/>`+
        `<circle class="s" cx="${cx}" cy="${cy}" r="${r}" ${dash}/>`+text(cx,cy+4,'四楼',mid+' opacity=".55"')+
        text(cx-r-17,cy+5,'M','font-style="italic"')+text(cx+r+9,cy+5,'N','font-style="italic"')+
        (t>=.35?line(`M${cx-r} ${cy}A${r} ${r} 0 0 1 ${at.map(f).join(' ')}`,'r','style="stroke-width:4"')+line(`M${cx-r} ${cy}L${at.map(f).join(' ')}`,'s',dash)+box(...at):'');
    }},
    wl4:{w:330,h:172,t:.12,live:true,tip:['拖动，抬高轨道','Drag to raise the orbit'],name:'空间站绕地球转，右边两条曲线是能量随轨道半径的变化',draw(t,now,m) {
      const {r,pull,slow}=law.climb(t), R=46, cx=92, cy=86;
      m.a=(m.a ?? 1)+Math.min(100,now-(m.now ?? now))*.0016*r**-1.5; m.now=now;
      const y=148, k=270, X=u=>200+u*106, by=key=>u=>[X(u),y-law.climb(u)[key]*k];
      return `<circle class="f" cx="${cx}" cy="${cy}" r="24"/>`+text(cx,cy+5,'地球',mid)+`<circle class="s" cx="${cx}" cy="${cy}" r="${R}" ${dash}/><circle class="r" cx="${cx}" cy="${cy}" r="${f(R*r)}"/>`+
        `<circle cx="${f(cx+R*r*Math.cos(m.a))}" cy="${f(cy-R*r*Math.sin(m.a))}" r="5" fill="${ink}"/>`+
        axes(200,y,322,12)+text(200,166,'<tspan font-style="italic">r</tspan><tspan dy="3" style="font-size:10px">1</tspan>',mid)+text(318,166,'r','font-style="italic"')+
        [['pull','克服引力',''],['slow','动能减少','stroke-dasharray="6 4"']].map(([key,s,d],i)=>line(`M210 ${22+i*18}h20`,'s',d)+text(236,27+i*18,s)+
          (t?line(plot(by(key),0,t,60),'s',d):'')+`<circle cx="${f(X(t))}" cy="${f(by(key)(t)[1])}" r="3.2" fill="${ink}"/>`).join('');
    }},
    wl13:{w:250,h:180,t:0,live:true,tip:['左右拖动，松手看他站不站得住','Drag, then let go and see if he holds'],name:'运动员侧身过弯，身体与冰面的夹角可以改变',draw(t,now,m) {
      const a=law.lean(t), off=law.tip(a), still=now===0;
      if (m.held) m.free=now;
      const swing=m.held?0:off*(still?.6:(1-Math.cos((now-(m.free ?? now))/260))/2);
      return skater(a+swing)+(still && off?`<g opacity=".25">${skater(a)}</g>`:'');
    }},
    hx3:{w:340,h:156,t:0,tip:['拖动，让反应进行','Drag to run the reaction'],name:'氮气和水的分子重新组合成氨气和氧气',draw(t) {
      const e=t*t*(3-2*t), at=(a,b,k=e)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)-18*Math.sin(Math.PI*k)];
      const water=Array.from({length:6},(_,i)=>[88+48*(i%2),30+46*Math.floor(i/2)]), nh=Array.from({length:4},(_,i)=>[214+48*(i%2),48+58*Math.floor(i/2)]);
      const n2=[[34,44],[34,106]], o2=[[312,30],[312,76],[312,122]];
      const N=nh.map((b,i)=>at([n2[i>>1][0]+(i%2?8:-8),n2[i>>1][1]],b)), O=water.map((a,i)=>at(a,[o2[i>>1][0]+(i%2?8:-8),o2[i>>1][1]]));
      const H=Array.from({length:12},(_,i)=>{ const w=water[i>>1], n=nh[Math.floor(i/3)], q=[90,210,330][i%3]*D;
        return at([w[0]+(i%2?9:-9),w[1]+8],[n[0]+13*Math.cos(q),n[1]+13*Math.sin(q)]); });
      const ball=(p,r,c,s)=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}" stroke="${ink}"/>`+(s?text(p[0],p[1]+4,s,mid+` style="font-size:11px${c==='#444'?';fill:#fff':''}"`):'');
      // 孤电子对画在氧原子上方，每对两点
      const pair=t<.02?water.map(([x,y])=>[-1,1].map(k=>`<circle cx="${x+k*8-1.8}" cy="${y-9}" r="1.3" fill="${ink}"/><circle cx="${x+k*8+1.8}" cy="${y-9}" r="1.3" fill="${ink}"/>`).join('')).join(''):'';
      const go=clamp((t-.1)/.6), el=t>.04 && t<.75?Array.from({length:12},(_,i)=>{ const p=at(O[i>>1],N[i%4],go); return text(p[0]+(i%2?5:-5),p[1]-6,'e⁻',mid+' style="font-size:9px"'); }).join(''):'';
      return H.map(p=>ball(p,5.5,'#fff')).join('')+O.map(p=>ball(p,9,'#ddd','O')).join('')+N.map(p=>ball(p,9,'#444','N')).join('')+pair+el;
    }},
    hx9:{w:330,h:194,t:.5,live:true,tip:['往左接通电路，往右拔掉塞子','Left closes the circuit, right pulls the stopper'],name:'锌电极和有机物电极插在电解液里，上面有开关和灯泡',draw(t,now) {
      const x=(t-.5)*2, on=x<-.12, air=clamp((x-.12)/.88), use=clamp((-x-.12)/.88), y=66;
      const zinc=18-9*use, k=Math.round(3+3*use-3*air), oh=3+Math.round(6*air), s=now/1000;
      const spots=[[118,96],[150,140],[186,104],[132,120],[168,160],[108,154],[204,136],[150,92],[186,166]];
      return line(`M62 ${y-10}V178H268V${y-10}`)+`<path d="M63 82H267V177H63Z" fill="#eee"/>`+line('M63 82H267')+
        `<rect x="${84}" y="52" width="${f(zinc)}" height="112" fill="#bbb" stroke="${ink}"/><rect x="216" y="52" width="16" height="112" fill="#555" stroke="${ink}"/>`+text(93,192,'Zn',mid)+text(224,192,'有机物',mid)+
        line(`M92 52V18H132M${on?'132 18L156 18':'132 18L153 6'}M156 18H178M202 18H224V52`)+
        `<circle class="s" cx="190" cy="18" r="12" style="fill:${on?'#ffe9a0':'#fff'}"/>`+line('M182 10L198 26M198 10L182 26')+
        (on?line('M190 1v-6M205 6l5 -4M175 6l-5 -4'):'')+
        line(`M106 ${y-10}H146M166 ${y-10}H212M236 ${y-10}H270`,'s','style="stroke-width:4"')+`<path d="M146 ${f(48-22*air)}h20l-3 15h-14Z" fill="#888" stroke="${ink}"/>`+
        Array.from({length:k},(_,i)=>text(236,72+i*17,'K⁺','style="font-size:11px"')).join('')+
        spots.slice(0,oh).map(([a,b],i)=>text(a+2*Math.sin(s*1.3+i*2),b+2*Math.cos(s+i),'OH⁻',mid+' style="font-size:12px"')).join('')+
        (air?Array.from({length:Math.ceil(4*air)},(_,i)=>{ const u=((s*.3+i*.25)%1+1)%1*3, j=Math.floor(u), p=[[112,44],[156,52],[158,92],[206,112]]; return text(mix(p[j][0],p[j+1][0],u-j),mix(p[j][1],p[j+1][1],u-j),'O₂',mid+' style="font-size:12px"'); }).join(''):'');
    }},
    dl1:{w:330,h:176,t:.52,live:true,tip:['拖动，把杨梅种到别处','Drag to plant the trees elsewhere'],name:'崩岗的剖面，正在下雨，杨梅树可以种在不同位置',draw(t,now) {
      const pts=[[14,48],[132,66],[152,116],[226,140],[322,150]], {x,i,n,mud}=law.grove(t), z=law.zones[i], s=now/1000;
      const ground=x=>{ const j=clamp(pts.findIndex(p=>p[0]>=x),1,4), [a,b]=[pts[j-1],pts[j]]; return mix(a[1],b[1],(x-a[0])/(b[0]-a[0])); };
      const pad=i===0?10:8, step=i===0?20:18, c=clamp(x,z[0]+pad+(n-1)*step/2,Math.max(z[0]+pad+(n-1)*step/2,z[1]-pad-(n-1)*step/2));
      const tree=Array.from({length:n},(_,j)=>{ const a=c+(j-(n-1)/2)*step, tilt=[0,58,24,0][i]; return `<g transform="translate(${f(a)} ${f(ground(a))}) rotate(${tilt})">${line('M0 2V-14')}<circle class="f" cx="0" cy="-20" r="8.5" style="fill:#777"/></g>`; }).join('');
      const start=i===0?c+(n-1)*step/2:20, flow=Array.from({length:Math.round(44*mud)},(_,j)=>{ const u=((s*.22+j*.137)%1+1)%1, a=mix(start,300,u); return `<circle cx="${f(a)}" cy="${f(ground(a)-2-(j%3)*1.6)}" r="${1.3+j%2*.7}" fill="${ink}"/>`; }).join('');
      const rain=line(Array.from({length:26},(_,j)=>{ const a=(j*47)%318+6, b=((s*90+j*29)%44+44)%44-6; return `M${a} ${f(b)}l-2 8`; }).join(''),'s','style="stroke-width:.8"');
      return rain+line('M'+pts.map(p=>p.join(' ')).join('L')+'V168H14Z','f')+`<path d="M236 ${f(ground(236))}Q280 ${f(ground(280)-44*mud)} 322 ${f(ground(322))}Z" fill="#555"/>`+flow+tree+
        [['集水坡面',52,96],['崩壁',116,112],['沟道',180,150],['洪积扇',272,165]].map(([a,b,c])=>text(b,c,a,mid)).join('');
    }},
    dl7:{w:330,h:190,t:.03,tip:['拖动日期','Drag the date'],name:'大棚正午的剖面，顶部保温被的影子随日期移动',draw(t) {
      const d=law.day(t), sun=window.GAOKAO_PRAY.sun(d), {from,to,raw}=law.shade(sun), x0=50, y0=140, h=110, top=x0+.7618*h, X=n=>x0+n;
      const wall=n=>-n*Math.tan(sun*D), k=[Math.cos(sun*D),Math.sin(sun*D)], r=.1336*h;
      // 光线擦着保温被两侧落下，落不到地上的那一段爬在北墙上
      const ray=side=>{ const p=[top+side*r*k[1],y0-h+side*r*k[0]], n=raw[side<0?0:1], end=n>=0?[X(n),y0]:[x0,y0-wall(n)]; return `M${f(p[0]+70*k[0])} ${f(p[1]-70*k[1])}L${end.map(f).join(' ')}`; };
      return line(`M${x0} ${y0}V62Q${x0+8} 30 ${f(top)} 30Q236 34 304 ${y0}`)+line(`M28 ${y0}H318`)+line(ray(-1)+ray(1),'s','style="stroke-width:.9"')+
        `<circle class="f" cx="${f(top)}" cy="${y0-h}" r="${f(r)}" style="fill:#555"/>`+
        (to>from?`<path d="M${f(X(from))} ${y0}H${f(X(to))}" stroke="${ink}" stroke-width="8"/>`:'')+
        (raw[0]<0?`<path d="M${x0-3} ${f(y0-wall(Math.min(0,raw[1])))}V${f(Math.max(62,y0-wall(raw[0])))}" stroke="#999" stroke-width="6"/>`:'')+
        text(12,y0+5,'北')+text(320,y0+5,'南','text-anchor="end"')+
        Array.from({length:12},(_,i)=>{ const a=mix(23,307,(30.4*i+1-16)/334); return a<20?'':line(`M${f(a)} 166v7`)+(i%2?text(a,162,i+1+'月',mid+' style="font-size:11px"'):''); }).join('');
    }}
  };

  // 脚、髋、肩随轴转动，内臂单独折向冰面。手套半径为 3.5。
  function skater(angle) {
    const c=Math.cos(angle*D), d=Math.sin(angle*D), point=(x,y=0)=>[70+x*c-y*d,150-x*d-y*c], [x,y]=point(92), hand=x+25;
    return line('M22 172Q8 30 150 24H242M182 172Q176 104 214 96H242','s','stroke-dasharray="6 5"')+line('M35 150H212')+
      line(`M58 150H84M105 150A35 35 0 0 0 ${point(35).map(f).join(' ')}`,'r')+line(`M70 150L${point(128).map(f).join(' ')}`,'r','stroke-dasharray="4 3"')+
      line([10,20,30,40,50,60].map(a=>{ const n=a===30||a===60?9:5, p=r=>[70+r*Math.cos(a*D),150-r*Math.sin(a*D)].map(f).join(' '); return `M${p(130-n)}L${p(130)}`; }).join('')+'M200 150A130 130 0 0 0 '+[62,150-130*Math.sin(Math.acos(-8/130))].map(f).join(' '),'s','style="stroke-width:.9"')+
      `<g transform="translate(70 150) rotate(${f(-angle)})" fill="${ink}"><path d="M3 -3L33 -1 60 -8 92 0M60 -8 38 -24 9 -34M92 0 84 -26 76 -48"
        fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="109" cy="0" r="9"/></g>
      <path d="M${f(x)} ${f(y)} Q${f(hand+19)} ${f((y+146)/2)} ${f(hand)} 146.5" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/>`+
      text(109,146,'θ')+text(50,169,'水平冰面');
  }

  // —— 2024 年上海卷 ——
  Object.assign(law,{
    // T 沿着看 OA 恒为 37° 的那段弧走，看 OB 的角跟着变。b 是 ∠BOT，都用度
    sight:b=>{ const r=Math.sin((127-b)*D)/Math.sin(37*D), x=r*Math.sin(b*D), y=r*Math.cos(b*D); return {x,y,see:Math.atan2(x,y-1)/D-b}; },
    // 等比数列首项取 1：两段区间里任取两个数相减，正的那一半由三截拼成
    spans:(q,n)=>[[0,q-1],[q**(n-1)-q,q**n-1],[0,q**n-q**(n-1)]],
    whole:(q,n)=>{ const [a,b,c]=law.spans(q,n); return b[0]<=Math.max(a[1],c[1])+1e-12; },
    wave24:x=>.42*x+1.05*Math.sin(1.9*x+.5),
    // 彗星：从近日点出发，过了几分之几个周期，人在哪儿（长半轴为 1，太阳在左边的焦点）
    orbit:t=>{ const e=Math.sqrt(3)/2, M=2*Math.PI*t; let E=M; for (let i=0;i<60;i++) E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E)); return [-Math.cos(E),-.5*Math.sin(E)]; },
    flux:t=>Math.cos(Math.PI*t),
    // 100 克水能化开多少，照题图上的两条线读的
    melt:(T,pts)=>{ const i=Math.min(4,Math.floor(T/20)); return mix(pts[i],pts[i+1],T/20-i); },
    nacl:T=>law.melt(T,[36.3,36.8,37.3,38,39.2,40.4]), kcl:T=>law.melt(T,[28,29.4,32.4,38,46,58.5]),
    // 岩层被挤弯：越往中间拱得越高。t 是挤到什么程度
    fold:(t,x)=>t*36*Math.exp(-(((x-165)/52)**2))-t*10
  });
  const SH24={
    'sxs24-11':{w:330,h:222,t:.85,tip:['拖动，让 T 沿着虚线走','Drag T along the dotted arc'],name:'O 在左下，A 在正右，B 在正上，两边一样长。T 在一段虚线弧上移动。O 点有一把量角的尺，每格两度。右边是一个 16.5 度的样板，和 T 点那个角的放大',draw(t) {
      const s=100, b=mix(1.5,24,t), G=(x,y)=>[92+x*s,204-y*s], T=law.sight(b), [tx,ty]=G(T.x,T.y), ray=(deg,r)=>G(r*Math.sin(deg*D),r*Math.cos(deg*D)).map(f).join(' ');
      const wedge=(y,a,more)=>`<path d="M318 ${y}L${f(318-104*Math.cos(a/2*D))} ${f(y-104*Math.sin(a/2*D))}A104 104 0 0 0 ${f(318-104*Math.cos(a/2*D))} ${f(y+104*Math.sin(a/2*D))}Z" ${more}/>`;
      return line(Array.from({length:16},(_,i)=>`M${ray(i*2,1.72)}L${ray(i*2,i%5?1.77:1.82)}`).join(''),'s','style="stroke-width:1"')+line('M'+Array.from({length:31},(_,i)=>ray(i,1.72)).join('L'),'s','style="stroke-width:1"')+
        line(plot(v=>{ const p=law.sight(mix(1.5,24,v)); return G(p.x,p.y); },0,1,40),'s','stroke-dasharray="2 4"')+line(`M${ray(0,0)}L${ray(b,1.7)}`,'s','stroke-dasharray="1 4"')+
        line(`M${ray(0,1)}L${ray(0,0)}L${ray(90,1)}L${f(tx)} ${f(ty)}ZM${ray(0,0)}L${f(tx)} ${f(ty)}`)+`<circle cx="${f(tx)}" cy="${f(ty)}" r="5" fill="${ink}"/>`+
        [['O',82,214],['A',204,212],['B',80,106]].map(([k,x,y])=>text(x,y,k,mid+' font-style="italic"')).join('')+text(tx-13,ty+1,'T',mid+' font-style="italic"')+
        wedge(56,16.5,`fill="none" stroke="${ink}" stroke-width="1.4" stroke-dasharray="4 3"`)+text(266,24,'16.5°',mid+' style="font-size:12px"')+
        wedge(128,T.see,'fill="#999" fill-opacity=".45" stroke="'+ink+'" stroke-width="1.4"')+text(264,168,'∠BTO',mid+' font-style="italic" style="font-size:12px"');
    }},
    'sxs24-12':{w:330,h:206,t:.18,tip:['拖动 q','Drag q'],name:'上面一根数轴标着 q 的位置，下面五行，是第 2、3、4、6、9 个集合，粗线画出相减能得到的数，每一行都缩放到一样宽',draw(t) {
      const q=mix(1.15,3.2,t), X=v=>40+(v-1)*122, at=X(q);
      return line('M28 26H318M312 22L318 26 312 30','s','style="stroke-width:1.2"')+[1,1.5,2,2.5,3].map(v=>line(`M${X(v)} 26v${v%1?-4:-7}`,'s','style="stroke-width:1.2"')+(v%1?'':text(X(v),44,v,mid+' style="font-size:12px"'))).join('')+`<circle cx="${f(at)}" cy="26" r="6" fill="${ink}"/>`+text(at,13,'q',mid+' font-style="italic"')+
        [2,3,4,6,9].map((n,i)=>{ const y=72+i*29, top=q**n-1, c=182, k=128/top;
          return text(24,y+4,`I<tspan font-size="9" dy="3">${n}</tspan>`,mid+' font-style="italic"')+line(`M${c-132} ${y}H${c+132}`,'s','style="stroke-width:.6"')+line(law.spans(q,n).map(([a,b])=>`M${f(c+a*k)} ${y}H${f(c+b*k)}M${f(c-a*k)} ${y}H${f(c-b*k)}`).join(''),'r','style="stroke-width:9"')+line(`M${c} ${y+7}v5`,'s','style="stroke-width:1"'); }).join('');
    }},
    'sxs24-16':{w:330,h:196,t:.06,tip:['拖动，让那个点往右走','Drag the point to the right'],name:'一条起伏的曲线，x₀ 在横轴上移动，水平虚线量出它左边的曲线有没有够到这么高。走过的地方，够不到的那些 x₀ 会在横轴上涂黑。这是随便举的一条曲线',draw(t,now,m) {
      const X=x=>150+x*47, Y=y=>92-y*32, x0=mix(-2.7,3.5,t), y0=law.wave24(x0), at=x=>[X(x),Y(law.wave24(x))];
      m.hi=Math.max(m.hi ?? t,t);
      const step=.02, runs=[]; let top=-9, on=null;
      for (let x=-6;x<=mix(-2.7,3.5,m.hi);x+=step) { const y=law.wave24(x), up=y>top; if (up) top=y; if (x<-2.7) continue; if (up && on===null) on=x; if (!up && on!==null) { runs.push([on,x-step]); on=null; } }
      if (on!==null) runs.push([on,mix(-2.7,3.5,m.hi)]);
      const over=[]; let from=null; for (let x=-3;x<x0-.03;x+=step) { const y=law.wave24(x)>=y0; if (y && from===null) from=x; if (!y && from!==null) { over.push([from,x]); from=null; } } if (from!==null) over.push([from,x0]);
      return line('M4 160H324M318 156L324 160 318 164','s','style="stroke-width:1.2"')+line(plot(at,-3,3.6,160),'s','style="stroke-width:1.8"')+over.map(([a,b])=>line(plot(at,a,b,30),'r','style="stroke-width:5;stroke:#999"')).join('')+
        line(`M4 ${f(Y(y0))}H${f(X(x0))}V160`,'s',dash)+line(runs.map(([a,b])=>`M${f(X(a))} 160H${f(X(b)+.8)}`).join(''),'r','style="stroke-width:7"')+`<circle cx="${f(X(x0))}" cy="${f(Y(y0))}" r="5.5" fill="${ink}"/>`+text(X(x0),182,'x<tspan font-size="9" dy="3">0</tspan>',mid+' font-style="italic"')+text(320,150,'x',mid+' font-style="italic"');
    }},
    'wls24-8':{w:330,h:190,t:0,tip:['拖动时间，让彗星走','Drag time and let it travel'],name:'彗星沿椭圆绕太阳走，从近处的 a 点出发。拖过去的每一小段时间一样长，留下的小点就是每一段的起点。右下的钟走一圈是一个周期',draw(t) {
      const G=([x,y])=>[146+x*128,86-y*128], [x,y]=G(law.orbit(t)), sun=146-128*Math.sqrt(3)/2, n=Math.floor(t*32+1e-9);
      return `<ellipse cx="146" cy="86" rx="128" ry="64" fill="none" stroke="${ink}" ${dash}/><circle cx="${f(sun)}" cy="86" r="8" fill="#bbb" stroke="${ink}"/>`+
        Array.from({length:n+1},(_,i)=>{ const [a,b]=G(law.orbit(i/32)); return `<circle cx="${f(a)}" cy="${f(b)}" r="2.4" fill="${ink}"/>`; }).join('')+
        [['a',12,74],['b',146,168],['c',286,90],['d',146,16]].map(([k,p,r])=>text(p,r,k,mid+' font-style="italic"')).join('')+[[18,86],[146,150],[274,86],[146,22]].map(([p,r])=>line(`M${p-3} ${r}h6M${p} ${r-3}v6`)).join('')+
        `<g transform="translate(${f(x)} ${f(y)})"><path d="M0 0L${[-7,0,7].map(o=>{ const dx=x-sun, dy=y-86, k=Math.hypot(dx,dy)||1, l=8+700/Math.max(k,18); return `${f(dx/k*l-dy/k*o)} ${f(dy/k*l+dx/k*o)}M0 0`; }).join('L')}" class="s" style="stroke-width:1.2"/><circle r="5" fill="${ink}"/></g>`+
        `<circle cx="302" cy="160" r="21" fill="#fff" stroke="${ink}" stroke-width="1.6"/>`+line([0,1,2,3].map(i=>`M${f(302+17*Math.sin(i*Math.PI/2))} ${f(160-17*Math.cos(i*Math.PI/2))}L${f(302+21*Math.sin(i*Math.PI/2))} ${f(160-21*Math.cos(i*Math.PI/2))}`).join(''))+line(`M302 160L${f(302+15*Math.sin(2*Math.PI*t))} ${f(160-15*Math.cos(2*Math.PI*t))}`,'r','style="stroke-width:2.4"');
    }},
    'wls24-12':{w:330,h:178,t:0,tip:['拖动，转那块磁铁','Drag to turn the magnet'],name:'顺着转轴看过去，磁铁夹在铁芯的开口里转，铁芯里的细线是穿过去的磁通，线多就是磁通大。右边的曲线记下转到每个角度时的磁通',draw(t,now,m) {
      const F=law.flux(t), n=Math.round(Math.abs(F)*6), up=F>=0, X=u=>214+u*104, Y=v=>84-v*54;
      m.lo=Math.min(m.lo ?? t,t); m.hi=Math.max(m.hi ?? t,t);
      const loops=Array.from({length:n},(_,i)=>{ const o=3+i*3.6; return `M62 ${46-o}V${18+20-o}H${154-22+o}V${130+o}H62V${122+o}`; }).join('');
      return `<path class="f" d="M44 14H156V154H44V118H80V130H132V38H80V50H44Z"/>`+line(loops,'s','style="stroke-width:1.1"')+(n?line(up?'M100 24l-8 4 8 4':'M92 24l8 4-8 4','s','style="stroke-width:1.6"'):'')+
        line(Array.from({length:6},(_,i)=>`M126 ${54+i*11}Q144 ${50+i*11} 162 ${56+i*11}`).join(''),'s','style="stroke-width:2.2"')+line('M162 56H176M162 111H176')+
        `<g transform="translate(62 84) rotate(${f(180*t)})"><path d="M-14 -28H14V0H-14Z" fill="#fff" stroke="${ink}" stroke-width="1.8"/><path d="M-14 0H14V28H-14Z" fill="#bbb" stroke="${ink}" stroke-width="1.8"/><text y="-9" ${mid}>N</text><text y="21" ${mid}>S</text></g>`+
        line('M214 150V20M210 26L214 20 218 26M206 84H324M318 80L324 84 318 88','s','style="stroke-width:1.2"')+text(238,24,'磁通',mid+' style="font-size:11px"')+text(306,102,'转角',mid+' style="font-size:11px"')+line(`M${X(.5)} 80v8M${X(1)} 80v8`)+
        (m.hi>m.lo?line(plot(u=>[X(u),Y(law.flux(u))],m.lo,m.hi,60),'r','style="stroke-width:2"'):'')+`<circle cx="${f(X(t))}" cy="${f(Y(F))}" r="5" fill="${ink}"/>`;
    }},
    'hxs24-6':{w:330,h:190,t:0,tip:['拖动，让这锅盐水凉下来','Drag to let the pan cool'],name:'一杯快熬干的盐水，杯底已经有许多方的氯化钠晶体。温度往下降，氯化钾是圆的，化不开就落到杯底',draw(t) {
      const T=100-80*t, have=50, kOut=Math.max(0,have-law.kcl(T)), sOut=law.nacl(100)-law.nacl(T), round=Math.round(kOut*.9), extra=Math.round(sOut*.9), spot=(i,cols,x0)=>[x0+(i%cols)*11+((Math.floor(i/cols)%2)*5),158-Math.floor(i/cols)*9];
      const square=(x,y)=>`<rect x="${f(x-4)}" y="${f(y-4)}" width="8" height="8" fill="#fff" stroke="${ink}" stroke-width="1.4"/>`;
      const base=30, all=[...Array(base).fill(0),...Array.from({length:round+extra},(_,i)=>i%6===5 && Math.floor(i/6)<extra?0:1)];
      return `<path class="f" d="M34 74H200V166H34Z" style="opacity:.55"/>`+line('M28 34L34 40V160Q34 167 41 167H193Q200 167 200 160V40L206 34')+line('M34 74H200','s','style="stroke-width:1"')+
        all.map((k,i)=>{ const [x,y]=spot(i,13,46); return k?`<circle cx="${f(x)}" cy="${f(y)}" r="4.2" fill="${ink}"/>`:square(x,y); }).join('')+
        (t<.6?line([80,117,154].map((x,i)=>`M${x} 66q-6 -8 0 -16t0 -16`).join(''),'s',`style="stroke-width:1.2;opacity:${f(1-t/.6)}"`):'')+
        `<rect x="246" y="22" width="14" height="118" rx="7" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="253" cy="148" r="13" fill="${ink}"/><rect x="250" y="${f(134-T)}" width="6" height="${f(12+T)}" fill="${ink}"/>`+[20,40,60,80,100].map(v=>line(`M264 ${134-v}h6`)+text(286,138-v,v,mid+' style="font-size:11px"')).join('')+text(309,38,'℃',mid+' style="font-size:11px"')+
        square(66,182)+text(92,186,'NaCl',mid+' style="font-size:12px"')+`<circle cx="136" cy="182" r="4.2" fill="${ink}"/>`+text(158,186,'KCl',mid+' style="font-size:12px"');
    }},
    'dls24-16':{w:330,h:196,t:0,tip:['拖动，让两边往中间挤','Drag to squeeze from both sides'],name:'平平的几层石头被两边往中间挤，慢慢弯起来。中间那层砂岩里散着许多黑色的油滴，油比水轻',draw(t) {
      const e=clamp(t/.6), tops=[34,62,90,120,150], y=(b,x)=>b+16-law.fold(e,x), edge=b=>plot(x=>[x,y(b,x)],14,316,60), rise=clamp((t-.12)/.8), ease=rise*rise*(3-2*rise);
      const shade=['#f4f4f4','#ddd','#fff','#ccc'];
      const beds=shade.map((c,i)=>`<path d="${edge(tops[i])}${plot(x=>[x,y(tops[i+1],x)],316,14,60).replace('M','L')}Z" fill="${c}" stroke="${ink}" stroke-width="1.3"/>`).join('');
      const drops=Array.from({length:34},(_,i)=>{ const p=(i*.618+.07)%1, q=(i*.755+.21)%1, x0=26+p*278, row=Math.floor(i/9), end=165+((i%9)-4)*(9-row), x=mix(x0,end,ease), d=mix(4+q*20,4.5+row*5.4,ease); return `<circle cx="${f(x)}" cy="${f(y(tops[1],x)+d)}" r="2.6" fill="${ink}"/>`; }).join('');
      return line('M8 20H322')+[['甲',62],['乙',165],['丙',268]].map(([k,x])=>text(x,14,k,mid)).join('')+beds+drops+(t<.98?line('M2 186h22m-6 -4l6 4 -6 4M328 186h-22m6 -4l-6 4 6 4','r','style="stroke-width:2"'):'');
    }}
  };
  const RAIL=[.07,.93], get=id=>LABS[id] || MORE[id] || Y23[id] || FJ24[id] || SH22[id] || SH23[id] || SH24[id];
  function html(id,L) {
    const o=get(id);
    return o?`<svg class="lab" data-lab="${id}" viewBox="0 0 ${o.w} ${o.h+22}" role="slider" tabindex="0" aria-label="${o.name}" aria-valuemin="0" aria-valuemax="100"></svg><p>${L(...o.tip)}</p>`:'';
  }
  // can：现在能不能动；quiet：不要动画
  function mount(svg,can,quiet) {
    const o=get(svg.dataset.lab), m={}, reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let t=o.t, grab, frame;
    const [a,b]=RAIL.map(n=>n*o.w), y=o.h+12, still=()=>quiet || reduced.matches;
    function draw(now=still()?0:performance.now()) {
      svg.innerHTML=o.draw(t,now,m)+line(`M${a} ${y}H${b}`,'s','style="stroke-width:1"')+`<circle cx="${f(mix(a,b,t))}" cy="${y}" r="6" fill="${ink}"/>`;
      svg.setAttribute('aria-valuenow',Math.round(t*100));
    }
    function run(now) {
      frame=requestAnimationFrame(run);
      const r=svg.getBoundingClientRect();
      if (!still() && r.bottom>0 && r.top<innerHeight) draw(now);
    }
    function set(v) { t=clamp(v); draw(); }
    svg.onpointerdown=e=>{
      if (!e.isPrimary || e.button || !can()) return;
      const r=svg.getBoundingClientRect(), k=o.w/r.width;
      svg.setPointerCapture(e.pointerId);
      m.held=true;
      if ((e.clientY-r.top)*k>o.h) set(((e.clientX-r.left)*k-a)/(b-a));
      grab={id:e.pointerId,x:e.clientX,t,span:(b-a)/k};
    };
    svg.onpointermove=e=>{ if (grab?.id===e.pointerId) set(grab.t+(e.clientX-grab.x)/grab.span); };
    svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{ if (grab?.id===e.pointerId) { grab=null; m.held=false; draw(); } };
    svg.onkeydown=e=>{
      const n={ArrowLeft:-.02,ArrowRight:.02}[e.key];
      if (!n || !can()) return;
      e.preventDefault();
      e.stopPropagation();
      m.free=performance.now();
      set(t+n);
    };
    draw();
    if (o.live) frame=requestAnimationFrame(run);
    return ()=>cancelAnimationFrame(frame);
  }
  const api={LABS,MORE,Y23,FJ24,SH22,SH23,SH24,law,html,mount};
  if (typeof window!=='undefined') window.GAOKAO_LAB=api;
  if (typeof module!=='undefined') module.exports=api;
})();
