(function () {
  'use strict';

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let soundTriggered = false;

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
          const map = { light: 12, medium: 22, heavy: 38, rigid: 18, soft: 10 };
          navigator.vibrate(map[style] || 20);
        }
      } catch (e) {}
    },
    notify(type) {
      try {
        if (tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred) {
          tg.HapticFeedback.notificationOccurred(type || 'success');
          return;
        }
      } catch (e) {}
      try {
        if (navigator.vibrate) {
          navigator.vibrate(type === 'success' ? [18, 40, 28] : [25, 30, 25]);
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
        if (navigator.vibrate) navigator.vibrate(8);
      } catch (e) {}
    }
  };

  function createNoiseBuffer(ctx, duration, pink) {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (pink) {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      } else {
        data[i] = white;
      }
    }
    return buffer;
  }

  function createImpulseReverb(ctx, seconds, decay) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  function playStudioSignature() {
    if (!AudioCtx || soundTriggered) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (audioCtx.state !== 'running') return;
      soundTriggered = true;

      const t = audioCtx.currentTime;

      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.82, t);
      master.connect(audioCtx.destination);

      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-18, t);
      comp.knee.setValueAtTime(20, t);
      comp.ratio.setValueAtTime(3.5, t);
      comp.attack.setValueAtTime(0.008, t);
      comp.release.setValueAtTime(0.28, t);
      comp.connect(master);

      const reverb = createImpulseReverb(audioCtx, 1.8, 2.6);
      const reverbWet = audioCtx.createGain();
      reverbWet.gain.setValueAtTime(0.28, t);
      reverb.connect(reverbWet);
      reverbWet.connect(comp);

      const dryBus = audioCtx.createGain();
      dryBus.gain.setValueAtTime(0.88, t);
      dryBus.connect(comp);
      dryBus.connect(reverb);

      // 1. Атмосферный вдох (розовый шум через резонансный фильтр)
      const breath = audioCtx.createBufferSource();
      breath.buffer = createNoiseBuffer(audioCtx, 1.0, true);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(240, t);
      bp.frequency.exponentialRampToValueAtTime(1900, t + 0.62);
      bp.Q.setValueAtTime(2.8, t);

      const breathGain = audioCtx.createGain();
      breathGain.gain.setValueAtTime(0.0001, t);
      breathGain.gain.linearRampToValueAtTime(0.14, t + 0.42);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);

      breath.connect(bp);
      bp.connect(breathGain);
      breathGain.connect(dryBus);
      breath.start(t);
      breath.stop(t + 0.96);

      // 2. Глубокий кинематографичный саб-импульс на моменте сборки логотипа (0.56с)
      const hit = t + 0.56;
      const subOsc = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(128, hit);
      subOsc.frequency.exponentialRampToValueAtTime(42, hit + 0.62);

      subGain.gain.setValueAtTime(0.0001, hit);
      subGain.gain.linearRampToValueAtTime(0.36, hit + 0.016);
      subGain.gain.exponentialRampToValueAtTime(0.0001, hit + 0.78);

      subOsc.connect(subGain);
      subGain.connect(comp);
      subOsc.start(hit);
      subOsc.stop(hit + 0.82);

      // 3. Теплый многослойный аккорд Dmaj9 (D4, F#4, A4, C#5, E5) со стерео-детюном
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(850, hit);
      lp.frequency.exponentialRampToValueAtTime(3400, hit + 0.48);
      lp.Q.setValueAtTime(0.9, hit);
      lp.connect(dryBus);

      const chordNotes = [
        { freq: 293.66, delay: 0.00, dur: 1.55, vol: 0.052 },
        { freq: 369.99, delay: 0.04, dur: 1.55, vol: 0.048 },
        { freq: 440.00, delay: 0.08, dur: 1.60, vol: 0.050 },
        { freq: 554.37, delay: 0.13, dur: 1.65, vol: 0.042 },
        { freq: 659.25, delay: 0.18, dur: 1.75, vol: 0.038 }
      ];

      chordNotes.forEach(note => {
        [-5, 0, 5].forEach((detune, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = idx === 1 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(note.freq, hit + note.delay);
          osc.detune.setValueAtTime(detune, hit + note.delay);

          const voiceVol = idx === 1 ? note.vol * 0.35 : note.vol;
          gain.gain.setValueAtTime(0.0001, hit + note.delay);
          gain.gain.linearRampToValueAtTime(voiceVol, hit + note.delay + 0.075);
          gain.gain.exponentialRampToValueAtTime(0.0001, hit + note.delay + note.dur);

          osc.connect(gain);
          gain.connect(lp);
          osc.start(hit + note.delay);
          osc.stop(hit + note.delay + note.dur + 0.06);
        });
      });

      // 4. Японский стеклянный колокольчик Фурин (высокие обертоны F#6 + A6)
      [1479.98, 1760.0].forEach((freq, i) => {
        const bell = audioCtx.createOscillator();
        const bellGain = audioCtx.createGain();
        const startT = hit + 0.14 + i * 0.09;
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq, startT);

        bellGain.gain.setValueAtTime(0.0001, startT);
        bellGain.gain.linearRampToValueAtTime(0.026 - i * 0.006, startT + 0.015);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, startT + 1.15);

        bell.connect(bellGain);
        bellGain.connect(reverb);
        bellGain.connect(comp);
        bell.start(startT);
        bell.stop(startT + 1.2);
      });
    } catch (e) {}
  }

  function playSwipeWhoosh() {
    if (!AudioCtx) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state !== 'running') return;
      const t = audioCtx.currentTime;

      const noise = audioCtx.createBufferSource();
      noise.buffer = createNoiseBuffer(audioCtx, 0.36, true);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, t);
      lp.frequency.exponentialRampToValueAtTime(160, t + 0.32);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

      noise.connect(lp);
      lp.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start(t);
      noise.stop(t + 0.36);
    } catch (e) {}
  }

  playStudioSignature();
  const unlock = () => {
    playStudioSignature();
    ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.removeEventListener(ev, unlock));
  };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { once: true, passive: true }));

  // Контейнер и полноэкранный 2D/3D-проекционный Canvas
  const overlay = document.createElement('div');
  overlay.id = 'sl-master-splash';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:2147483647',
    'background:#040A07',
    'overflow:hidden',
    'touch-action:none',
    'user-select:none',
    '-webkit-user-select:none',
    'clip-path:circle(150% at 50% 45%)',
    'transition:clip-path 0.88s cubic-bezier(0.77, 0, 0.175, 1), opacity 0.45s ease 0.44s'
  ].join(';');

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;';
  overlay.appendChild(canvas);
  document.body.prepend(overlay);

  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let DPR = Math.min(window.devicePixelRatio || 1, 3);

  function updateViewport() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  updateViewport();
  window.addEventListener('resize', updateViewport);

  // Библиотека кривых и пружинной физики
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const easeOutQuint = t => 1 - Math.pow(1 - t, 5);
  const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutBack = t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  // Процедурные объемные световые сферы (Mesh Aurora)
  const auroraNodes = [
    { rx: -0.22, ry: -0.18, r: 210, color: 'rgba(82, 189, 72, 0.22)', speedX: 0.7, speedY: 0.5, phase: 0.0 },
    { rx: 0.24, ry: -0.12, r: 190, color: 'rgba(229, 57, 53, 0.16)', speedX: -0.6, speedY: 0.8, phase: 1.7 },
    { rx: 0.05, ry: 0.22, r: 230, color: 'rgba(244, 123, 32, 0.13)', speedX: 0.5, speedY: -0.6, phase: 3.1 }
  ];

  // 3D-поле частиц, лепестков сакуры и искр с перспективой (z-глубина)
  const TOTAL_PARTICLES = 78;
  const particles = Array.from({ length: TOTAL_PARTICLES }, (_, idx) => {
    const z = 0.25 + Math.random() * 0.95;
    const kind = idx % 6 === 0 ? 'petal' : (idx % 4 === 0 ? 'ring' : 'spark');
    return {
      x: (Math.random() - 0.5) * 460,
      y: (Math.random() - 0.5) * 820,
      z,
      vx: (Math.random() - 0.5) * 0.28 * z,
      vy: (-0.22 - Math.random() * 0.55) * z,
      size: (kind === 'petal' ? 4.8 : (kind === 'ring' ? 3.2 : 1.9)) * z,
      alpha: (0.28 + Math.random() * 0.65) * z,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.045,
      kind,
      color: idx % 3 === 0 ? '#68E05E' : (idx % 3 === 1 ? '#FF9442' : '#FFE0C2')
    };
  });

  // Световые орбиты Энсо с переменной толщиной и бегущими искрами
  const ensoOrbits = [
    { r: 84, w: 2.0, arc: Math.PI * 1.42, speed: 0.95, offset: 0.3, c1: 'rgba(94, 207, 84, 0.65)', c2: 'rgba(94, 207, 84, 0.0)' },
    { r: 102, w: 1.1, arc: Math.PI * 0.95, speed: -0.72, offset: 2.4, c1: 'rgba(255, 255, 255, 0.32)', c2: 'rgba(255, 255, 255, 0.0)' },
    { r: 120, w: 1.5, arc: Math.PI * 1.18, speed: 0.52, offset: 4.1, c1: 'rgba(235, 52, 48, 0.52)', c2: 'rgba(235, 52, 48, 0.0)' },
    { r: 138, w: 0.8, arc: Math.PI * 0.65, speed: -0.38, offset: 1.1, c1: 'rgba(244, 123, 32, 0.35)', c2: 'rgba(244, 123, 32, 0.0)' }
  ];

  // Интерактивный 3D-параллакс от пальца и гироскопа
  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let touchRipples = [];

  overlay.addEventListener('pointerdown', e => {
    haptics.selection();
    touchRipples.push({
      x: e.clientX,
      y: e.clientY,
      born: performance.now(),
      dur: 650
    });
  }, { passive: true });

  overlay.addEventListener('pointermove', e => {
    targetTiltX = ((e.clientX / W) - 0.5) * 32;
    targetTiltY = ((e.clientY / H) - 0.5) * 32;
  }, { passive: true });

  window.addEventListener('deviceorientation', e => {
    if (e.gamma !== null && e.beta !== null) {
      targetTiltX = clamp(e.gamma, -25, 25) * 0.9;
      targetTiltY = clamp(e.beta - 45, -25, 25) * 0.9;
    }
  }, { passive: true });

  // Векторный рендер фирменной 3D-эмблемы Суши Love с многослойными бликами
  function renderBrandHeart(cx, cy, scale, shineProg, beatMult, tiltAngle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltAngle);
    ctx.scale(scale * beatMult, scale * beatMult);
    ctx.translate(-60, -54);

    // Внешнее рубиново-изумрудное свечение
    ctx.save();
    ctx.shadowColor = 'rgba(230, 38, 37, 0.62)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;

    // 3D-толщина (нижний объемный срез подложки)
    const depthPath = new Path2D('M60 107 C55 103 5 70 5 38 C5 18 20 5 38 5 C48 5 56 10 60 17 C64 10 72 5 82 5 C100 5 115 18 115 38 C115 70 65 103 60 107 Z');
    ctx.fillStyle = '#C9DFC8';
    ctx.fill(depthPath);

    // Основная фарфорово-белая подложка
    const basePath = new Path2D('M60 103 C55 99 5 66 5 34 C5 14 20 1 38 1 C48 1 56 6 60 13 C64 6 72 1 82 1 C100 1 115 14 115 34 C115 66 65 99 60 103 Z');
    ctx.fillStyle = '#FFFFFF';
    ctx.fill(basePath);
    ctx.restore();

    // Внутренний рубиновый контур
    const heartClip = new Path2D('M60 98 C56 95 10 64 10 34 C10 17 23 6 38 6 C48 6 56 12 60 20 C64 12 72 6 82 6 C97 6 110 17 110 34 C110 64 64 95 60 98 Z');
    ctx.save();
    ctx.clip(heartClip);

    const rubyGrad = ctx.createLinearGradient(0, 0, 0, 108);
    rubyGrad.addColorStop(0.0, '#FF6460');
    rubyGrad.addColorStop(0.45, '#E62625');
    rubyGrad.addColorStop(0.85, '#A61111');
    rubyGrad.addColorStop(1.0, '#780808');
    ctx.fillStyle = rubyGrad;
    ctx.fillRect(0, 0, 120, 108);

    // Фирменные шелковые волны внутри сердца
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5.6;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    [
      'M2 28 Q 34 38, 66 20',
      'M4 46 Q 48 56, 98 22',
      'M16 64 Q 62 72, 114 34',
      'M32 82 Q 74 86, 112 54'
    ].forEach(d => ctx.stroke(new Path2D(d)));

    ctx.shadowColor = 'transparent';

    // Верхний стеклянный блик (купол)
    const topGloss = ctx.createLinearGradient(0, 3, 0, 38);
    topGloss.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
    topGloss.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = topGloss;
    ctx.beginPath();
    ctx.ellipse(60, 18, 45, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Нижний контровой рефлекс
    const rimLight = ctx.createLinearGradient(0, 74, 0, 102);
    rimLight.addColorStop(0, 'rgba(255, 180, 170, 0.0)');
    rimLight.addColorStop(1, 'rgba(255, 190, 180, 0.34)');
    ctx.fillStyle = rimLight;
    ctx.fillRect(0, 74, 120, 28);

    // Кинематографичный световой луч (Specularity Sweep)
    if (shineProg > 0 && shineProg < 1) {
      const sweepX = lerp(-70, 190, shineProg);
      const sweep = ctx.createLinearGradient(sweepX - 28, 0, sweepX + 28, 108);
      sweep.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
      sweep.addColorStop(0.5, 'rgba(255, 255, 255, 0.74)');
      sweep.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, 120, 108);
    }

    ctx.restore();
    ctx.restore();
  }

  // Тонкий архитектурный уголок-видоискатель по периметру экрана
  function renderFrameCorners(alpha) {
    if (alpha <= 0.01) return;
    const pad = 20;
    const len = 14;
    ctx.save();
    ctx.globalAlpha = alpha * 0.28;
    ctx.strokeStyle = '#8CF082';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';

    // Верхний левый
    ctx.beginPath();
    ctx.moveTo(pad, pad + len);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + len, pad);
    ctx.stroke();

    // Верхний правый
    ctx.beginPath();
    ctx.moveTo(W - pad - len, pad);
    ctx.lineTo(W - pad, pad);
    ctx.lineTo(W - pad, pad + len);
    ctx.stroke();

    // Нижний левый
    ctx.beginPath();
    ctx.moveTo(pad, H - pad - len);
    ctx.lineTo(pad, H - pad);
    ctx.lineTo(pad + len, H - pad);
    ctx.stroke();

    // Нижний правый
    ctx.beginPath();
    ctx.moveTo(W - pad - len, H - pad);
    ctx.lineTo(W - pad, H - pad);
    ctx.lineTo(W - pad, H - pad - len);
    ctx.stroke();

    ctx.restore();
  }

  // Сценарий виброоткликов по ключевым кадрам анимации
  const hapticTimeline = [
    { at: 120, fired: false, run: () => haptics.impact('soft') },
    { at: 560, fired: false, run: () => haptics.impact('heavy') },
    { at: 1120, fired: false, run: () => haptics.impact('light') },
    { at: 1680, fired: false, run: () => haptics.impact('soft') }
  ];

  // Главный цикл рендеринга 60/120 FPS
  const startTime = performance.now();
  const DURATION = 2650;
  let rafId = null;
  let isClosing = false;

  function renderFrame(now) {
    const elapsed = now - startTime;
    const tSec = elapsed / 1000;

    // Запускаем тактильные импульсы строго в такт визуальным событиям
    for (let i = 0; i < hapticTimeline.length; i++) {
      const cue = hapticTimeline[i];
      if (!cue.fired && elapsed >= cue.at) {
        cue.fired = true;
        cue.run();
      }
    }

    tiltX = lerp(tiltX, targetTiltX, 0.08);
    tiltY = lerp(tiltY, targetTiltY, 0.08);

    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.44;

    // 1. Базовый глубокий изумрудно-обсидиановый фон
    const baseGrad = ctx.createRadialGradient(
      cx + tiltX * 0.5,
      cy + tiltY * 0.5,
      12,
      cx,
      cy,
      Math.max(W, H) * 0.85
    );
    baseGrad.addColorStop(0.0, '#123322');
    baseGrad.addColorStop(0.45, '#081810');
    baseGrad.addColorStop(1.0, '#030805');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Живые световые туманности (Mesh Aurora)
    const auroraFade = easeOutExpo(clamp(elapsed / 800, 0, 1));
    auroraNodes.forEach(node => {
      const nx = cx + node.rx * W + Math.sin(tSec * node.speedX + node.phase) * 28 + tiltX * 0.4;
      const ny = cy + node.ry * H + Math.cos(tSec * node.speedY + node.phase) * 28 + tiltY * 0.4;
      const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, node.r);
      g.addColorStop(0, node.color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalAlpha = auroraFade;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    });

    // 3. Декоративная архитектурная рамка по углам
    renderFrameCorners(easeOutExpo(clamp((elapsed - 200) / 700, 0, 1)));

    // 4. Вращающиеся световые орбиты Энсо и ударная волна
    const orbitProgress = easeOutExpo(clamp((elapsed - 100) / 950, 0, 1));
    ctx.save();
    ctx.translate(cx + tiltX * 0.35, cy - 38 + tiltY * 0.35);

    // Двойная ударная волна в момент сборки эмблемы (0.56с)
    [560, 720].forEach((waveStart, idx) => {
      const wp = clamp((elapsed - waveStart) / 1100, 0, 1);
      if (wp > 0 && wp < 1) {
        const wRad = lerp(22, 230 - idx * 30, easeOutQuint(wp));
        const wAlpha = (1 - wp) * (0.48 - idx * 0.16);
        ctx.beginPath();
        ctx.arc(0, 0, wRad, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 0 ? `rgba(94, 207, 84, ${wAlpha})` : `rgba(255, 255, 255, ${wAlpha})`;
        ctx.lineWidth = (2.2 - idx * 0.8) * (1 - wp);
        ctx.stroke();
      }
    });

    ensoOrbits.forEach(orb => {
      const r = orb.r * (0.6 + 0.4 * orbitProgress);
      const a0 = orb.offset + tSec * orb.speed;
      const a1 = a0 + orb.arc * orbitProgress;
      ctx.beginPath();
      ctx.arc(0, 0, r, a0, a1);
      ctx.strokeStyle = orb.c1;
      ctx.lineWidth = orb.w;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Светящаяся головка орбиты
      if (orbitProgress > 0.2) {
        const tipX = Math.cos(a1) * r;
        const tipY = Math.sin(a1) * r;
        ctx.beginPath();
        ctx.arc(tipX, tipY, orb.w * 1.45, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.75 * orbitProgress;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    });
    ctx.restore();

    // 5. Трехмерное поле частиц с глубиной
    const pFade = clamp(elapsed / 650, 0, 1);
    particles.forEach(p => {
      p.x += p.vx + Math.sin(tSec * 1.7 + p.phase) * 0.25 * p.z;
      p.y += p.vy;
      p.rot += p.rotV;
      if (p.y < -H * 0.55) p.y = H * 0.55;
      if (p.x < -W * 0.55) p.x = W * 0.55;
      if (p.x > W * 0.55) p.x = -W * 0.55;

      const px = cx + p.x + tiltX * (p.z * 0.75);
      const py = cy + p.y + tiltY * (p.z * 0.75);
      const flicker = 0.5 + 0.5 * Math.sin(tSec * 3.8 + p.phase);

      ctx.save();
      ctx.globalAlpha = p.alpha * flicker * pFade;
      ctx.translate(px, py);
      ctx.rotate(p.rot);

      if (p.kind === 'petal') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size, -p.size * 0.45, p.size, p.size * 0.45, 0, p.size);
        ctx.bezierCurveTo(-p.size, p.size * 0.45, -p.size, -p.size * 0.45, 0, -p.size);
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 6. Центральная 3D-эмблема сердца с двойным пульсом и наклоном
    const heartIntro = clamp((elapsed - 140) / 680, 0, 1);
    const heartScale = 0.84 * easeOutBack(heartIntro);
    const shineProgress = clamp((elapsed - 780) / 920, 0, 1);

    // Реалистичный двойной ритм сердца (луб-дуб)
    const beatCycle = (tSec - 0.85) % 1.15;
    let beatMult = 1;
    if (tSec > 0.85) {
      if (beatCycle >= 0 && beatCycle < 0.16) {
        beatMult = 1 + 0.065 * Math.sin((beatCycle / 0.16) * Math.PI);
      } else if (beatCycle >= 0.20 && beatCycle < 0.34) {
        beatMult = 1 + 0.038 * Math.sin(((beatCycle - 0.20) / 0.14) * Math.PI);
      }
    }

    const tiltAngle = (tiltX * 0.0028) + Math.sin(tSec * 1.6) * 0.018;
    if (heartIntro > 0) {
      renderBrandHeart(
        cx + tiltX * 0.55,
        cy - 38 + tiltY * 0.55,
        heartScale,
        shineProgress,
        beatMult,
        tiltAngle
      );
    }

    // 7. Кинематографичный выезд типографики из маски
    const titleProg = easeOutExpo(clamp((elapsed - 440) / 680, 0, 1));
    const subProg = easeOutExpo(clamp((elapsed - 620) / 650, 0, 1));
    const pillProg = easeOutExpo(clamp((elapsed - 820) / 620, 0, 1));

    if (titleProg > 0.01) {
      const titleY = cy + 56;
      const fontSize = Math.round(clamp(W * 0.082, 27, 40));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, titleY - 36, W, 50);
      ctx.clip();

      ctx.globalAlpha = titleProg;
      ctx.font = `800 ${fontSize}px Unbounded, Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const yOff = lerp(42, 0, titleProg);
      const textGrad = ctx.createLinearGradient(0, titleY - 20, 0, titleY + 20);
      textGrad.addColorStop(0.0, '#FFFFFF');
      textGrad.addColorStop(1.0, '#C7F2C3');
      ctx.fillStyle = textGrad;
      ctx.fillText('СУШИ LOVE', cx + tiltX * 0.22, titleY + yOff);
      ctx.restore();
    }

    if (subProg > 0.01) {
      const subY = cy + 94;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, subY - 16, W, 28);
      ctx.clip();

      ctx.globalAlpha = subProg * 0.72;
      ctx.font = '600 11.5px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const subOff = lerp(24, 0, subProg);
      ctx.fillText('ЯПОНСКАЯ КУХНЯ  •  ЛЕСНОЙ', cx + tiltX * 0.16, subY + subOff);
      ctx.restore();
    }

    // Стеклянная капсула статуса под заголовком
    if (pillProg > 0.01) {
      const pillY = cy + 134 + lerp(14, 0, pillProg);
      const pillW = 176;
      const pillH = 28;
      ctx.save();
      ctx.globalAlpha = pillProg;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx - pillW / 2 + tiltX * 0.12, pillY - pillH / 2, pillW, pillH, 99);
      ctx.fill();
      ctx.stroke();

      // Пульсирующий зеленый индикатор свежести
      const dotX = cx - pillW / 2 + 16 + tiltX * 0.12;
      ctx.fillStyle = '#5ECF54';
      ctx.shadowColor = '#5ECF54';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(dotX, pillY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '600 11.5px Inter, system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Готовим из-под ножа', dotX + 10, pillY + 0.5);
      ctx.restore();
    }

    // 8. Интерактивные волны от касания пальцем
    touchRipples = touchRipples.filter(r => now - r.born < r.dur);
    touchRipples.forEach(r => {
      const rp = (now - r.born) / r.dur;
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, lerp(8, 95, easeOutExpo(rp)), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(94, 207, 84, ${(1 - rp) * 0.55})`;
      ctx.lineWidth = 1.6 * (1 - rp);
      ctx.stroke();
      ctx.restore();
    });

    // 9. Нижний индикатор прогресса и подсказка пропуска
    const globalProg = clamp(elapsed / DURATION, 0, 1);
    const barW = 140;
    const barH = 3;
    const barX = cx - barW / 2;
    const barY = H - 56;

    ctx.save();
    ctx.globalAlpha = clamp(elapsed / 450, 0, 0.9);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 99);
    ctx.fill();

    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0.0, '#5ECF54');
    barGrad.addColorStop(0.6, '#9CF78F');
    barGrad.addColorStop(1.0, '#F47B20');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * easeInOutCubic(globalProg), barH, 99);
    ctx.fill();
    ctx.restore();

    if (!isClosing) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  rafId = requestAnimationFrame(renderFrame);

  function closeSplash(byUser) {
    if (isClosing) return;
    isClosing = true;
    if (byUser) {
      playStudioSignature();
      playSwipeWhoosh();
      haptics.notify('success');
    } else {
      haptics.impact('light');
    }

    overlay.style.clipPath = 'circle(0% at 50% 44%)';
    overlay.style.opacity = '0';

    setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateViewport);
      overlay.remove();
    }, 900);
  }

  overlay.addEventListener('click', () => closeSplash(true));
  setTimeout(() => closeSplash(false), DURATION);
})();
