(function () {
  'use strict';

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let played = false;

  const tg = window.Telegram && window.Telegram.WebApp;
  function softHaptic() {
    try {
      if (tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred) {
        tg.HapticFeedback.impactOccurred('soft');
        return;
      }
    } catch (e) {}
    try {
      if (navigator.vibrate) navigator.vibrate(10);
    } catch (e) {}
  }

  // Деликатный акустический звук в стиле японской арфы Кото и фарфоровой чаши
  // Звучит чисто, воздушно и нежно — без басовых ударов и синтезаторного гула
  function playKotoChime() {
    if (!AudioCtx || played) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (audioCtx.state !== 'running') return;
      played = true;

      const t = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.45, t);
      master.connect(audioCtx.destination);

      // Мягкая пентатоника Хира-дзёси (D5 -> E5 -> F#5 -> A5 -> D6)
      // Напоминает легкое прикосновение к шелковым струнам
      const notes = [
        { freq: 587.33, delay: 0.00, dur: 1.35, vol: 0.055 },
        { freq: 659.25, delay: 0.11, dur: 1.35, vol: 0.048 },
        { freq: 739.99, delay: 0.22, dur: 1.40, vol: 0.052 },
        { freq: 880.00, delay: 0.34, dur: 1.55, vol: 0.058 },
        { freq: 1174.66, delay: 0.48, dur: 1.85, vol: 0.042 }
      ];

      notes.forEach(n => {
        const start = t + n.delay;

        // Основной теплый тон
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, start);

        // Тонкий гармонический обертон (октава выше, очень тихо — эффект фарфора)
        const overtone = audioCtx.createOscillator();
        const overGain = audioCtx.createGain();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(n.freq * 2, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(n.vol, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

        overGain.gain.setValueAtTime(0.0001, start);
        overGain.gain.linearRampToValueAtTime(n.vol * 0.18, start + 0.012);
        overGain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur * 0.45);

        osc.connect(gain);
        overtone.connect(overGain);
        gain.connect(master);
        overGain.connect(master);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + n.dur + 0.05);
        overtone.stop(start + n.dur * 0.5 + 0.05);
      });
    } catch (e) {}
  }

  // Запускаем сразу при открытии, а если браузер ждет касания — подхватываем ТОЛЬКО пока заставка на экране
  playKotoChime();
  function unlockWhileActive() {
    if (!document.getElementById('sl-elegant-splash')) {
      cleanupUnlock();
      return;
    }
    playKotoChime();
    cleanupUnlock();
  }
  function cleanupUnlock() {
    ['pointerdown', 'touchstart', 'keydown'].forEach(ev => {
      document.removeEventListener(ev, unlockWhileActive);
    });
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => {
    document.addEventListener(ev, unlockWhileActive, { passive: true });
  });

  // Стили в концепции «Тихая роскошь»: глубокий матовый изумрудно-графитовый тон,
  // идеально перетекающий в шапку приложения (#0F261B), много воздуха и чистая типографика
  const css = `
    #sl-elegant-splash {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 44%, #163526 0%, #0D1F16 58%, #08130E 100%);
      color: #F7F5F0;
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
      opacity: 1;
      transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #sl-elegant-splash.is-leaving {
      opacity: 0;
      transform: scale(1.015);
      pointer-events: none;
    }
    #sl-elegant-splash .sl-ambient {
      position: absolute;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(217, 43, 43, 0.14) 0%, rgba(82, 189, 72, 0.08) 45%, transparent 72%);
      filter: blur(28px);
      opacity: 0;
      transform: scale(0.85);
      animation: slAmbientBreath 1.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      pointer-events: none;
    }
    #sl-elegant-splash .sl-center {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 0 28px;
    }
    #sl-elegant-splash .sl-mark {
      width: 54px;
      height: 50px;
      margin-bottom: 22px;
      opacity: 0;
      transform: translateY(8px) scale(0.94);
      animation: slFadeRise 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.08s forwards;
    }
    #sl-elegant-splash .sl-mark svg {
      width: 100%;
      height: 100%;
      display: block;
      filter: drop-shadow(0 8px 20px rgba(0, 0, 0, 0.35));
    }
    #sl-elegant-splash .sl-wordmark {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      font-family: Unbounded, Inter, system-ui, sans-serif;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-indent: 0.22em;
      color: #F7F5F0;
      opacity: 0;
      transform: translateY(8px);
      animation: slFadeRise 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards;
    }
    #sl-elegant-splash .sl-divider {
      width: 28px;
      height: 1px;
      background: rgba(247, 245, 240, 0.24);
      margin: 16px 0 14px;
      opacity: 0;
      transform: scaleX(0.3);
      animation: slLineExpand 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.36s forwards;
    }
    #sl-elegant-splash .sl-caption {
      font-family: Inter, system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.24em;
      text-indent: 0.24em;
      text-transform: uppercase;
      color: rgba(247, 245, 240, 0.58);
      opacity: 0;
      transform: translateY(6px);
      animation: slFadeRise 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.44s forwards;
    }
    @keyframes slAmbientBreath {
      to { opacity: 1; transform: scale(1.05); }
    }
    @keyframes slFadeRise {
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes slLineExpand {
      to { opacity: 1; transform: scaleX(1); }
    }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Лаконичный матовый знак Суши Love (без тяжелых 3D-обводок и бликов)
  const cleanMarkSVG = `
    <svg viewBox="0 0 120 108" aria-hidden="true">
      <defs>
        <clipPath id="slCleanClip">
          <path d="M60 98 C56 95 10 64 10 34 C10 17 23 6 38 6 C48 6 56 12 60 20 C64 12 72 6 82 6 C97 6 110 17 110 34 C110 64 64 95 60 98 Z"/>
        </clipPath>
        <linearGradient id="slMatteLacquer" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#E53935"/>
          <stop offset="100%" stop-color="#B71C1C"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#slCleanClip)">
        <rect width="120" height="108" fill="url(#slMatteLacquer)"/>
        <path d="M2 28 Q 34 38, 66 20" stroke="#F7F5F0" stroke-width="5.2" stroke-linecap="round" fill="none" opacity="0.94"/>
        <path d="M4 46 Q 48 56, 98 22" stroke="#F7F5F0" stroke-width="5.2" stroke-linecap="round" fill="none" opacity="0.94"/>
        <path d="M16 64 Q 62 72, 114 34" stroke="#F7F5F0" stroke-width="5.2" stroke-linecap="round" fill="none" opacity="0.94"/>
        <path d="M32 82 Q 74 86, 112 54" stroke="#F7F5F0" stroke-width="5.2" stroke-linecap="round" fill="none" opacity="0.94"/>
      </g>
    </svg>
  `;

  const splash = document.createElement('div');
  splash.id = 'sl-elegant-splash';
  splash.setAttribute('aria-hidden', 'true');
  splash.innerHTML = `
    <div class="sl-ambient"></div>
    <div class="sl-center">
      <div class="sl-mark">${cleanMarkSVG}</div>
      <div class="sl-wordmark">СУШИ LOVE</div>
      <div class="sl-divider"></div>
      <div class="sl-caption">Японская кухня · Лесной</div>
    </div>
  `;
  document.body.prepend(splash);

  softHaptic();

  let isClosing = false;
  function closeSplash() {
    if (isClosing) return;
    isClosing = true;
    cleanupUnlock();
    splash.classList.add('is-leaving');
    setTimeout(() => {
      splash.remove();
      style.remove();
    }, 680);
  }

  splash.addEventListener('click', () => {
    playKotoChime();
    softHaptic();
    closeSplash();
  });

  setTimeout(closeSplash, 1650);
})();
