(function () {
  'use strict';

  const tg = window.Telegram && window.Telegram.WebApp;
  const haptics = {
    impact(style) {
      try {
        if (tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred) {
          tg.HapticFeedback.impactOccurred(style || 'medium');
          return;
        }
      } catch (e) {}
      try {
        if (navigator.vibrate) {
          const map = { light: 10, medium: 18, heavy: 32, rigid: 15, soft: 8 };
          navigator.vibrate(map[style] || 16);
        }
      } catch (e) {}
    },
    selection() {
      try {
        if (tg && tg.HapticFeedback && tg.HapticFeedback.selectionChanged) {
          tg.HapticFeedback.selectionChanged();
          return;
        }
      } catch (e) {}
      try {
        if (navigator.vibrate) navigator.vibrate(6);
      } catch (e) {}
    }
  };

  // Контейнер заставки в стиле премиального японского ресторана (черный сланец + красный лак Уруси + сусальное золото)
  const splash = document.createElement('div');
  splash.id = 'sl-omakase-splash';
  splash.setAttribute('aria-hidden', 'true');
  splash.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:2147483647',
    'background:#0B0A0A',
    'overflow:hidden',
    'touch-action:none',
    'user-select:none',
    '-webkit-user-select:none',
    'transform:translateY(0%)',
    'transition:transform 0.78s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.45s ease 0.35s'
  ].join(';');

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;';
  splash.appendChild(canvas);
  document.body.prepend(splash);

  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let DPR = Math.min(window.devicePixelRatio || 1, 3);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const easeOutQuint = t => 1 - Math.pow(1 - t, 5);
  const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutBack = t => {
    const c1 = 1.5;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  // Процедурная текстура черного японского сланца и угля Бинчотан (генерируется 1 раз в offscreen-буфер)
  const slateCanvas = document.createElement('canvas');
  slateCanvas.width = 256;
  slateCanvas.height = 256;
  const sCtx = slateCanvas.getContext('2d');
  sCtx.fillStyle = '#0D0C0B';
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 1 + Math.random() * 3.5;
    const h = 0.8 + Math.random() * 1.4;
    const bright = Math.random() > 0.5;
    sCtx.fillStyle = bright ? 'rgba(255, 245, 230, 0.024)' : 'rgba(0, 0, 0, 0.28)';
    sCtx.fillRect(x, y, w, h);
  }
  const slatePattern = ctx.createPattern(slateCanvas, 'repeat');

  // Теплые угли и золотые искры (тематика гриля и японской кухни, без зеленого неона)
  const EMBER_COUNT = 38;
  const embers = Array.from({ length: EMBER_COUNT }, (_, i) => ({
    x: (Math.random() - 0.5) * 420,
    y: (Math.random() - 0.5) * 760,
    vx: (Math.random() - 0.5) * 0.24,
    vy: -0.18 - Math.random() * 0.42,
    size: 1.0 + Math.random() * 2.1,
    alpha: 0.25 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? '#E5A95C' : (i % 3 === 1 ? '#D93829' : '#F3D299')
  }));

  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  splash.addEventListener('pointermove', e => {
    targetTiltX = ((e.clientX / W) - 0.5) * 20;
    targetTiltY = ((e.clientY / H) - 0.5) * 20;
  }, { passive: true });

  // Традиционный японский геометрический орнамент Сэйгайха (волны океана) по нижнему краю
  function drawSeigaihaWaves(alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.11;
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;

    const r = 34;
    const rows = 3;
    const cols = Math.ceil(W / (r * 2)) + 2;
    const baseY = H - 36;

    for (let row = 0; row < rows; row++) {
      const y = baseY + row * 18;
      const offsetX = (row % 2) * r;
      for (let col = -1; col < cols; col++) {
        const x = col * r * 2 + offsetX;
        for (let ring = 1; ring <= 3; ring++) {
          ctx.beginPath();
          ctx.arc(x, y, (r / 3) * ring, Math.PI, 0, false);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Процедурная векторная отрисовка премиального ролла (вид с торца: нори, рис, лосось, авокадо)
  function drawArtisanRoll(cx, cy, progress, tSec) {
    if (progress <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(progress, progress);

    const R = 48;

    // 1. Внешний лист темного жареного нори с золотистым кантом
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = '#121815';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.stroke();
    ctx.restore();

    // 2. Слой жемчужного риса с зернистой текстурой
    ctx.beginPath();
    ctx.arc(0, 0, R - 4.5, 0, Math.PI * 2);
    const riceGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, R - 4);
    riceGrad.addColorStop(0, '#FFFFFF');
    riceGrad.addColorStop(0.75, '#F2EFE9');
    riceGrad.addColorStop(1, '#DCD6C8');
    ctx.fillStyle = riceGrad;
    ctx.fill();

    // Зернышки риса по кругу
    ctx.fillStyle = 'rgba(205, 198, 184, 0.55)';
    for (let i = 0; i < 26; i++) {
      const ang = (i / 26) * Math.PI * 2 + tSec * 0.08;
      const dist = 27 + (i % 3) * 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(ang) * dist, Math.sin(ang) * dist, 3.2, 1.7, ang + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Внутренний тонкий контур нори вокруг начинки
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#18211C';
    ctx.fill();

    // 4. Начинка: сочный лосось, сливочный сыр и ломтик авокадо
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
    ctx.clip();

    // Лосось (верхняя половина)
    const salmonGrad = ctx.createLinearGradient(-18, -18, 18, 4);
    salmonGrad.addColorStop(0, '#FF7A59');
    salmonGrad.addColorStop(1, '#E0482B');
    ctx.fillStyle = salmonGrad;
    ctx.fillRect(-20, -20, 40, 22);

    // Прожилки лосося
    ctx.strokeStyle = 'rgba(255, 228, 214, 0.65)';
    ctx.lineWidth = 1.4;
    [-10, -2, 6, 13].forEach(lx => {
      ctx.beginPath();
      ctx.moveTo(lx, -18);
      ctx.quadraticCurveTo(lx + 4, -8, lx - 2, 2);
      ctx.stroke();
    });

    // Сливочный сыр (левый нижний сектор)
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-20, 20);
    ctx.lineTo(2, 20);
    ctx.closePath();
    ctx.fill();

    // Спелый авокадо (правый нижний сектор — единственный деликатный природный акцент)
    const avoGrad = ctx.createLinearGradient(0, 0, 18, 18);
    avoGrad.addColorStop(0, '#88B858');
    avoGrad.addColorStop(1, '#4E7A2E');
    ctx.fillStyle = avoGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.lineTo(20, 20);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // 5. Изящные бамбуковые палочки (Хаси), плавно сходящиеся к роллу
    const chopSlide = easeOutExpo(clamp(progress * 1.15, 0, 1));
    const offset = lerp(90, 0, chopSlide);
    ctx.save();
    ctx.strokeStyle = '#C99B63';
    ctx.lineCap = 'round';

    // Верхняя палочка
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(36 + offset, -34 - offset * 0.5);
    ctx.lineTo(135 + offset, -78 - offset * 0.5);
    ctx.stroke();

    // Нижняя палочка
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(42 + offset, -16 - offset * 0.5);
    ctx.lineTo(142 + offset, -52 - offset * 0.5);
    ctx.stroke();

    // Золотые колечки на палочках
    ctx.strokeStyle = '#F3D299';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(86 + offset, -56 - offset * 0.5);
    ctx.lineTo(90 + offset, -58 - offset * 0.5);
    ctx.moveTo(92 + offset, -34 - offset * 0.5);
    ctx.lineTo(96 + offset, -36 - offset * 0.5);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Фирменная печать бренда (Ханко) с красным японским лаком Уруси и сердцем Суши Love
  function drawBrandSeal(cx, cy, scale, shineProg) {
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-32, -30);

    // Белая фарфоровая окантовка
    ctx.save();
    ctx.shadowColor = 'rgba(217, 56, 41, 0.45)';
    ctx.shadowBlur = 18;
    const outer = new Path2D('M32 55 C29 53 3 35 3 18 C3 7 11 1 20 1 C26 1 30 4 32 8 C34 4 38 1 44 1 C53 1 61 7 61 18 C61 35 35 53 32 55 Z');
    ctx.fillStyle = '#F7F3EB';
    ctx.fill(outer);
    ctx.restore();

    // Красный лак Уруси
    const inner = new Path2D('M32 52 C30 50 6 34 6 18 C6 9 13 3.5 20 3.5 C25.5 3.5 29.5 6.5 32 11 C34.5 6.5 38.5 3.5 44 3.5 C51 3.5 58 9 58 18 C58 34 34 50 32 52 Z');
    ctx.save();
    ctx.clip(inner);

    const lacquer = ctx.createLinearGradient(0, 0, 0, 56);
    lacquer.addColorStop(0, '#E84233');
    lacquer.addColorStop(1, '#9E1B14');
    ctx.fillStyle = lacquer;
    ctx.fillRect(0, 0, 64, 56);

    // Фирменные волны бренда
    ctx.strokeStyle = '#F7F3EB';
    ctx.lineWidth = 3.1;
    ctx.lineCap = 'round';
    [
      'M1 15 Q 18 20, 35 11',
      'M2 25 Q 26 30, 52 12',
      'M9 34 Q 33 38, 60 18',
      'M17 44 Q 39 46, 59 29'
    ].forEach(d => ctx.stroke(new Path2D(d)));

    if (shineProg > 0 && shineProg < 1) {
      const sx = lerp(-40, 100, shineProg);
      const sweep = ctx.createLinearGradient(sx - 15, 0, sx + 15, 56);
      sweep.addColorStop(0, 'rgba(255,255,255,0)');
      sweep.addColorStop(0.5, 'rgba(255,255,255,0.6)');
      sweep.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, 64, 56);
    }

    ctx.restore();
    ctx.restore();
  }

  // Калиграфический круг Энсо (золотой мазок кисти)
  function drawEnsoBrush(cx, cy, radius, progress) {
    if (progress <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    const startAngle = -Math.PI * 0.72;
    const totalArc = Math.PI * 1.84 * progress;

    const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    grad.addColorStop(0, 'rgba(212, 175, 55, 0.75)');
    grad.addColorStop(0.55, 'rgba(243, 210, 153, 0.42)');
    grad.addColorStop(1, 'rgba(217, 56, 41, 0.15)');

    ctx.beginPath();
    ctx.arc(0, 0, radius, startAngle, startAngle + totalArc);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Тонкий внутренний контур
    ctx.beginPath();
    ctx.arc(0, 0, radius - 6, startAngle + 0.15, startAngle + totalArc * 0.92);
    ctx.strokeStyle = 'rgba(255, 245, 230, 0.14)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  // Тонкие архитектурные линии-рамки по углам
  function drawMinimalCorners(alpha) {
    if (alpha <= 0.01) return;
    const p = 22;
    const l = 12;
    ctx.save();
    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = '#C9A96E';
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(p, p + l); ctx.lineTo(p, p); ctx.lineTo(p + l, p);
    ctx.moveTo(W - p - l, p); ctx.lineTo(W - p, p); ctx.lineTo(W - p, p + l);
    ctx.moveTo(p, H - p - l); ctx.lineTo(p, H - p); ctx.lineTo(p + l, H - p);
    ctx.moveTo(W - p - l, H - p); ctx.lineTo(W - p, H - p); ctx.lineTo(W - p, H - p - l);
    ctx.stroke();
    ctx.restore();
  }

  const hapticCues = [
    { at: 150, fired: false, run: () => haptics.impact('soft') },
    { at: 580, fired: false, run: () => haptics.impact('medium') },
    { at: 1050, fired: false, run: () => haptics.impact('light') }
  ];

  const startTime = performance.now();
  const DURATION = 2300;
  let rafId = null;
  let closed = false;

  function render(now) {
    const elapsed = now - startTime;
    const tSec = elapsed / 1000;

    for (let i = 0; i < hapticCues.length; i++) {
      if (!hapticCues[i].fired && elapsed >= hapticCues[i].at) {
        hapticCues[i].fired = true;
        hapticCues[i].run();
      }
    }

    tiltX = lerp(tiltX, targetTiltX, 0.08);
    tiltY = lerp(tiltY, targetTiltY, 0.08);

    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.44;

    // 1. Фон черного японского сланца + теплое угольное свечение по центру
    if (slatePattern) {
      ctx.fillStyle = slatePattern;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = '#0B0A0A';
      ctx.fillRect(0, 0, W, H);
    }

    const ambientGrad = ctx.createRadialGradient(
      cx + tiltX * 0.5,
      cy - 20 + tiltY * 0.5,
      10,
      cx,
      cy,
      Math.max(W, H) * 0.8
    );
    ambientGrad.addColorStop(0.0, 'rgba(62, 24, 18, 0.36)');
    ambientGrad.addColorStop(0.45, 'rgba(20, 16, 14, 0.72)');
    ambientGrad.addColorStop(1.0, 'rgba(7, 6, 6, 0.96)');
    ctx.fillStyle = ambientGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Традиционные японские волны Сэйгайха и золотые уголки
    const bgDetailAlpha = easeOutExpo(clamp(elapsed / 800, 0, 1));
    drawSeigaihaWaves(bgDetailAlpha);
    drawMinimalCorners(bgDetailAlpha);

    // 3. Теплые золотые и янтарные искры в воздухе
    const emberAlpha = clamp(elapsed / 600, 0, 1);
    embers.forEach(em => {
      em.x += em.vx + Math.sin(tSec * 1.5 + em.phase) * 0.18;
      em.y += em.vy;
      if (em.y < -H * 0.5) em.y = H * 0.5;
      const flicker = 0.45 + 0.55 * Math.sin(tSec * 3.2 + em.phase);
      ctx.save();
      ctx.globalAlpha = em.alpha * flicker * emberAlpha;
      ctx.fillStyle = em.color;
      ctx.beginPath();
      ctx.arc(cx + em.x + tiltX * 0.3, cy + em.y + tiltY * 0.3, em.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 4. Золотой круг Энсо + авторский ролл с бамбуковыми палочками в центре
    const ensoProg = easeOutQuint(clamp((elapsed - 80) / 900, 0, 1));
    const rollProg = easeOutBack(clamp((elapsed - 160) / 720, 0, 1));

    drawEnsoBrush(cx + tiltX * 0.35, cy - 42 + tiltY * 0.35, 76, ensoProg);
    drawArtisanRoll(cx + tiltX * 0.5, cy - 42 + tiltY * 0.5, rollProg, tSec);

    // 5. Типографика бренда: СУШИ [Печать Уруси] LOVE
    const titleProg = easeOutExpo(clamp((elapsed - 440) / 680, 0, 1));
    const subProg = easeOutExpo(clamp((elapsed - 620) / 640, 0, 1));

    if (titleProg > 0.01) {
      const titleY = cy + 62;
      const fontSize = Math.round(clamp(W * 0.076, 25, 36));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, titleY - 36, W, 52);
      ctx.clip();

      ctx.globalAlpha = titleProg;
      ctx.font = `800 ${fontSize}px Unbounded, Inter, system-ui, sans-serif`;
      ctx.textBaseline = 'middle';

      const yOff = lerp(38, 0, titleProg);
      const tGrad = ctx.createLinearGradient(0, titleY - 18, 0, titleY + 18);
      tGrad.addColorStop(0.0, '#FFFDF9');
      tGrad.addColorStop(1.0, '#E8DEC8');
      ctx.fillStyle = tGrad;

      const leftW = ctx.measureText('СУШИ').width;
      const rightW = ctx.measureText('LOVE').width;
      const gap = 46;
      const totalW = leftW + gap + rightW;
      const startX = cx - totalW / 2 + tiltX * 0.2;

      ctx.textAlign = 'left';
      ctx.fillText('СУШИ', startX, titleY + yOff);
      ctx.fillText('LOVE', startX + leftW + gap, titleY + yOff);
      ctx.restore();

      // Красная лаковая печать бренда прямо между словами СУШИ и LOVE
      const sealScale = 0.64 * easeOutBack(clamp((elapsed - 520) / 580, 0, 1));
      const shineProg = clamp((elapsed - 900) / 850, 0, 1);
      drawBrandSeal(startX + leftW + gap / 2, titleY - 2 + yOff, sealScale, shineProg);
    }

    if (subProg > 0.01) {
      const subY = cy + 98;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, subY - 14, W, 26);
      ctx.clip();

      ctx.globalAlpha = subProg * 0.72;
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#D4AF37';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const subOff = lerp(20, 0, subProg);
      ctx.fillText('АВТОРСКИЕ РОЛЛЫ  •  ЛЕСНОЙ', cx + tiltX * 0.14, subY + subOff);
      ctx.restore();
    }

    // 6. Тонкая золотая нить прогресса внизу экрана
    const prog = clamp(elapsed / DURATION, 0, 1);
    const barW = 128;
    const barH = 2;
    const barX = cx - barW / 2;
    const barY = H - 54;

    ctx.save();
    ctx.globalAlpha = clamp(elapsed / 400, 0, 0.85);
    ctx.fillStyle = 'rgba(255, 245, 230, 0.12)';
    ctx.fillRect(barX, barY, barW, barH);

    const lineGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    lineGrad.addColorStop(0.0, '#D93829');
    lineGrad.addColorStop(0.5, '#E5A95C');
    lineGrad.addColorStop(1.0, '#FFF3D6');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(barX, barY, barW * easeInOutCubic(prog), barH);
    ctx.restore();

    if (!closed) {
      rafId = requestAnimationFrame(render);
    }
  }

  rafId = requestAnimationFrame(render);

  function closeSplash(byTap) {
    if (closed) return;
    closed = true;
    if (byTap) haptics.selection();
    splash.style.transform = 'translateY(-100%)';
    splash.style.opacity = '0';

    setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      splash.remove();
    }, 800);
  }

  splash.addEventListener('click', () => closeSplash(true));
  setTimeout(() => closeSplash(false), DURATION);
})();
