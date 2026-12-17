/* 各册指针动效。预设负责生成、绘制粒子，画布和调度随册启停。 */
(() => {
  'use strict';

  const PRESETS = {
    rbti: {
      move: brush, down: drop, draw: drawInk,
      ink: '#2b2420', night: '#e1c899',
      speed: 0.55, trailMs: 700, dropMs: 500,
      radius: 16, accent: '.rb-option', accentRadius: 21
    },
    city: {
      down: stamp, draw: drawStamp, dropMs: 980,
      ink: '#403783', night: '#b8bcff'
    },
    love: {
      move: scrap, down: burst, draw: drawPaper,
      speed: 0.38, spacing: 34, trailMs: 960, dropMs: 840,
      ink: ['#1f3f8f', '#e2a73b', '#d9677a', '#2f6b55'],
      night: ['#98b4ff', '#ffd17c', '#ff9bac', '#8dd8b7']
    },
    laufey: {
      move: staff, down: notes, draw: drawMusic,
      speed: 0.42, spacing: 8, trailMs: 200, dropMs: 960,
      ink: '#2d2a26', night: '#e2cfae', colorVar: '--vol'
    },
    bird: {
      down: feather, draw: drawFeather, dropMs: 1200,
      ink: '#276451', night: '#9ad5bc'
    }
  };

  function stamp(preset, point) {
    return { point, angle: (Math.random() - 0.5) * 0.46, life: preset.dropMs };
  }

  function drawStamp(ctx, p, t, ink) {
    const elapsed = t * PRESETS.city.dropMs;
    const press = Math.min(1, elapsed / 80);
    const r = 13 * (1 + 0.2 * (1 - press) ** 2);
    ctx.translate(p.point.x, p.point.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = 0.55 * (1 - Math.max(0, elapsed - 80) / 900);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.moveTo(-r * 0.8, 0);
    ctx.lineTo(r * 0.8, 0);
    ctx.stroke();
  }

  function paper(point, life, dx, dy) {
    return {
      point, life, dx, dy, size: 3 + Math.random() * 3,
      color: Math.floor(Math.random() * 4),
      angle: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 8
    };
  }

  function scrap(preset, from) {
    return paper(from, preset.trailMs, Math.random() * 16 - 8, 0);
  }

  function burst(preset, point, target, index, lite) {
    const n = Math.round((4 + Math.floor(Math.random() * 3)) / (lite ? 2 : 1));
    const offset = Math.random() * Math.PI * 2;
    return Array.from({ length: n }, (_, i) => {
      const a = offset + i * 2 * Math.PI / n;
      const r = 16 + Math.random() * 14;
      return paper(point, preset.dropMs, r * Math.cos(a), r * Math.sin(a));
    });
  }

  function drawPaper(ctx, p, t, colors) {
    const drift = 1 - (1 - t) ** 3;
    ctx.translate(p.point.x + p.dx * drift, p.point.y + p.dy * drift + 32 * t ** 1.5);
    ctx.rotate(p.angle + t * p.spin);
    const s = p.size / 2;
    ctx.beginPath();
    ctx.moveTo(-s, -0.3 * s);
    ctx.lineTo(0.7 * s, -0.7 * s);
    ctx.lineTo(s, 0.2 * s);
    ctx.lineTo(-0.4 * s, 0.65 * s);
    ctx.closePath();
    ctx.fillStyle = colors[p.color];
    ctx.globalAlpha = 0.72 * (1 - t ** 1.5);
    ctx.fill();
  }

  function staff(preset, from) {
    return { from, life: preset.trailMs };
  }

  function notes(preset, point, target, index, lite) {
    const pair = !lite && Math.random() < 0.45;
    return (pair ? [-1, 1] : [1]).map(side => ({
      point, side, spread: pair ? 10 : 0, life: preset.dropMs
    }));
  }

  function drawMusic(ctx, p, t, ink) {
    ctx.beginPath();
    if (p.from) {
      ctx.globalAlpha = 0.15 * (1 - t) ** 2;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 0.6;
      for (let i = -2; i <= 2; i++) {
        const y = p.from.y + 2.5 * i;
        ctx.moveTo(p.from.x - 9, y);
        ctx.lineTo(p.from.x + 9, y);
      }
      ctx.stroke();
      return;
    }
    const sway = Math.sin(t * Math.PI * 2);
    ctx.translate(p.point.x + p.side * (3 * sway + p.spread * Math.sqrt(t)), p.point.y - t * 40);
    ctx.rotate(0.12 * sway * p.side);
    ctx.globalAlpha = 0.7 * (1 - t * t);
    ctx.fillStyle = ink;
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -10);
    ctx.bezierCurveTo(1, -8, 7, -7, 4, -3);
    ctx.quadraticCurveTo(4, -6, 1.3, -6.5);
    ctx.lineTo(1.3, 0.5);
    ctx.bezierCurveTo(1, 4, -5, 5, -5, 2);
    ctx.bezierCurveTo(-5, 0, -2, -1, 0, 0);
    ctx.fill();
  }

  function feather(preset, point) {
    return { point, side: Math.random() < 0.5 ? -1 : 1, life: preset.dropMs };
  }

  function drawFeather(ctx, p, t, ink) {
    const phase = 2.5 * Math.PI * t;
    ctx.translate(p.point.x + p.side * 10 * Math.sin(phase), p.point.y + 48 * t);
    ctx.rotate(p.side * (0.5 + 0.75 * Math.cos(phase)));
    ctx.globalAlpha = 0.6 * (1 - t ** 1.6);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-6, 3, -4, -6, 2, -10);
    ctx.quadraticCurveTo(5, -6, 3.5, -2);
    ctx.lineTo(1, 0);
    ctx.lineTo(3.5, -0.7);
    ctx.quadraticCurveTo(3, 4, 0, 6);
    ctx.moveTo(0.5, 10);
    ctx.quadraticCurveTo(-2, 2, 1.5, -7);
    ctx.stroke();
  }

  function brush(preset, from, to, speed) {
    const pressure = 1 - speed / preset.speed;
    return {
      from, to, width: 0.55 + pressure * 1.15,
      alpha: 0.18 * pressure, life: preset.trailMs
    };
  }

  // 五种固定轮廓。扩散只缩放同一轮廓，水线不会逐帧跳动。
  function drop(preset, point, target, index) {
    const radius = target.closest(preset.accent) ? preset.accentRadius : preset.radius;
    const phase = index % 5 * 1.257;
    const edge = [];
    for (let i = 0; i < 64; i++) {
      const a = i * Math.PI / 32;
      const r = 1 + 0.065 * Math.sin(3 * a + phase) + 0.04 * Math.cos(7 * a - phase)
        + 0.025 * Math.sin(17 * a + phase) + 0.014 * Math.cos(29 * a - phase);
      edge.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return { point, radius, edge, life: preset.dropMs };
  }

  function drawInk(ctx, p, t, ink) {
    if (p.from) {
      ctx.globalAlpha = p.alpha * (1 - t) ** 2;
      ctx.strokeStyle = ink;
      ctx.lineWidth = p.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.from.x, p.from.y);
      ctx.lineTo(p.to.x, p.to.y);
      ctx.stroke();
      return;
    }

    const { x, y } = p.point;
    const r = p.radius * (1 - 0.8 * (1 - t) ** 3);
    const wash = ctx.createRadialGradient(x, y, 0, x, y, r * 1.15);
    wash.addColorStop(0, ink);
    wash.addColorStop(0.65, ink + '80');
    wash.addColorStop(1, ink + '18');
    ctx.beginPath();
    for (const [dx, dy] of p.edge) ctx.lineTo(x + r * dx, y + r * dy);
    ctx.closePath();
    ctx.fillStyle = wash;
    ctx.globalAlpha = 0.18 * (1 - t);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.08 * (1 - t);
    ctx.stroke();
  }

  const root = document.documentElement;
  const body = document.body;
  const fine = matchMedia('(pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fxObserver = new MutationObserver(sync);
  let preset, activeFx, active;

  function route() {
    const next = Object.hasOwn(PRESETS, body.dataset.vol) ? PRESETS[body.dataset.vol] : null;
    if (next === preset) return;
    if (preset) {
      active?.stop();
      active = null;
      if (!preset.move) document.removeEventListener('pointerdown', clickOnly);
      fxObserver.disconnect();
      fine.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    }
    preset = next;
    if (!preset) return;
    if (preset.move) watch();
    else document.addEventListener('pointerdown', clickOnly, { passive: true });
  }

  // 只有点击效果的册，首次有效按下前不占画布，也不监听移动。
  function clickOnly(e) {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !enabled()) return;
    if (!active) watch();
    active?.down(e);
  }

  function enabled() {
    return preset && fine.matches && !reduced.matches && root.dataset.fx !== 'none';
  }

  function watch() {
    fxObserver.observe(root, { attributes: true, attributeFilter: ['data-fx'] });
    fine.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  function sync() {
    const fx = root.dataset.fx || 'rich';
    const on = enabled();
    if (active && on && activeFx === fx) return;
    active?.stop();
    activeFx = fx;
    active = on ? mount(preset, fx === 'lite') : null;
  }

  function mount(effect, lite) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:35';
    const limit = lite ? 24 : 48;
    const particles = [];
    let style;
    let frame = null, last, start, count = 0, drops = 0, travel = 0;

    function clear() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      const { innerWidth: w, innerHeight: h } = window;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      last = null;
    }

    function enqueue(p) {
      if (!p) return;
      p.born = performance.now();
      if (lite) p.life /= 2;
      if (particles.length === limit) particles.shift();
      particles.push(p);
      if (frame === null) frame = requestAnimationFrame(paint);
    }

    function paint(now) {
      clear();
      let ink = root.dataset.theme === 'dark' ? effect.night : effect.ink;
      if (effect.colorVar) {
        style ||= window.getComputedStyle(body);
        ink = style.getPropertyValue(effect.colorVar).trim() || ink;
      }
      for (let i = 0; i < particles.length;) {
        const p = particles[i];
        const t = Math.max(0, now - p.born) / p.life;
        if (t >= 1) particles.splice(i, 1);
        else {
          ctx.save();
          effect.draw(ctx, p, t, ink);
          ctx.restore();
          i++;
        }
      }
      frame = particles.length ? requestAnimationFrame(paint) : null;
    }

    function move(e) {
      if (e.pointerType !== 'mouse' || !effect.move) return;
      const point = { x: e.clientX, y: e.clientY, time: e.timeStamp };
      const prev = last;
      last = point;
      const dt = prev && point.time - prev.time;
      if (!prev || dt <= 0 || dt > 80) {
        start = point;
        count = 0;
        travel = 0;
        return;
      }
      const distance = Math.hypot(point.x - prev.x, point.y - prev.y);
      if (!distance) return;
      const speed = distance / dt;
      // 碎纸与谱线按路程采样，避免高刷新率鼠标产生过密残影。
      if (effect.spacing) {
        travel = speed < effect.speed ? travel + distance : 0;
        const step = effect.spacing * (lite ? 2 : 1);
        if (travel >= step) {
          enqueue(effect.move(effect, prev, point, speed));
          travel %= step;
        }
        return;
      }
      // 轻量档每两段合成一段，快移则立即断笔。
      if (speed < effect.speed) {
        if (lite && ++count < 2) return;
        enqueue(effect.move(effect, start, point, speed));
      }
      start = point;
      count = 0;
    }

    function down(e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !effect.down) return;
      const result = effect.down(effect, { x: e.clientX, y: e.clientY }, e.target, drops++, lite);
      if (Array.isArray(result)) result.forEach(enqueue);
      else enqueue(result);
    }

    resize();
    body.appendChild(canvas);
    window.addEventListener('resize', resize);
    if (effect.move) {
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', down, { passive: true });
    }
    function stop() {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      if (frame !== null) cancelAnimationFrame(frame);
      clear();
      canvas.remove();
    }
    return { stop, down };
  }

  new MutationObserver(route).observe(body, { attributes: true, attributeFilter: ['data-vol'] });
  route();
})();
