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

  const RAIL=[.07,.93], get=id=>LABS[id] || MORE[id];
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
  const api={LABS,MORE,law,html,mount};
  if (typeof window!=='undefined') window.GAOKAO_LAB=api;
  if (typeof module!=='undefined') module.exports=api;
})();
