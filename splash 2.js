(function () {
  const host = 'https://' + 'i.ibb.co';
  const path = '/QFXL27sb/IMG-9341.jpg';
  const BG = host + path;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  function playSplashSound() {
    if (!AudioCtx) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const t = audioCtx.currentTime;

      const notes = [
        { freq: 130.81, start: 0.00, dur: 0.85, type: 'sine', gain: 0.11 },
        { freq: 440.00, start: 0.08, dur: 0.45, type: 'sine', gain: 0.065 },
        { freq: 554.37, start: 0.18, dur: 0.48, type: 'sine', gain: 0.065 },
        { freq: 659.25, start: 0.28, dur: 0.55, type: 'triangle', gain: 0.06 },
        { freq: 880.00, start: 0.40, dur: 0.70, type: 'sine', gain: 0.075 },
        { freq: 1318.5, start: 0.54, dur: 0.80, type: 'sine', gain: 0.045 }
      ];

      notes.forEach(n => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = n.type;
        osc.frequency.setValueAtTime(n.freq, t + n.start);
        gain.gain.setValueAtTime(0.0001, t + n.start);
        gain.gain.exponentialRampToValueAtTime(n.gain, t + n.start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + n.start + n.dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t + n.start);
        osc.stop(t + n.start + n.dur + 0.03);
      });
    } catch (e) {}
  }

  function playTapSound() {
    if (!AudioCtx) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.08);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (e) {}
  }

  playSplashSound();

  const unlockEvents = ['pointerdown', 'touchstart', 'keydown'];
  function unlockAndPlay() {
    playSplashSound();
    unlockEvents.forEach(ev => document.removeEventListener(ev, unlockAndPlay));
  }
  unlockEvents.forEach(ev => document.addEventListener(ev, unlockAndPlay, { once: true, passive: true }));

  const css = `
    #splash {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #07140D;
      overflow: hidden;
      transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
                  visibility 0.65s;
    }
    #splash.hide {
      opacity: 0;
      transform: scale(1.06);
      visibility: hidden;
      pointer-events: none;
    }
    #splash .bg {
      position: absolute;
      inset: -4%;
      background:
        radial-gradient(circle at 50% 42%, rgba(22, 56, 39, 0.42) 0%, rgba(7, 20, 13, 0.88) 72%, #050E09 100%),
        url('${BG}') center/cover no-repeat;
      filter: saturate(1.18) contrast(1.08) brightness(0.78);
      transform: scale(1.14);
      animation: slBgDrift 3.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    #splash .aura {
      position: absolute;
      width: 320px;
      height: 320px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(94, 207, 84, 0.28) 0%, rgba(229, 57, 53, 0.14) 42%, transparent 72%);
      filter: blur(24px);
      opacity: 0;
      transform: scale(0.5);
      animation: slAuraPulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards;
      pointer-events: none;
    }
    #splash .center-box {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 0 18px;
    }
    #splash .badge-top {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font-family: Inter, system-ui, sans-serif;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #8CF082;
      margin-bottom: 18px;
      opacity: 0;
      transform: translateY(-12px);
      animation: slFadeDown 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards;
    }
    #splash .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #5ECF54;
      box-shadow: 0 0 8px #5ECF54;
    }
    #splash .row {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
      font-family: Unbounded, Inter, system-ui, sans-serif;
      font-weight: 800;
      font-size: clamp(26px, 7.8vw, 42px);
      letter-spacing: 0.04em;
      color: #FFFFFF;
      text-shadow: 0 8px 28px rgba(0, 0, 0, 0.65);
    }
    #splash .w {
      display: inline-block;
      opacity: 0;
    }
    #splash .w.left {
      animation: slWordLeft 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards;
    }
    #splash .w.right {
      animation: slWordRight 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards;
    }
    #splash .heart {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 0;
      height: clamp(36px, 10vw, 54px);
      margin: 0;
      opacity: 0;
      transform: scale(0.2) rotate(-14deg);
      filter: drop-shadow(0 8px 20px rgba(230, 38, 37, 0.55));
      animation:
        slHeartReveal 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.42s forwards,
        slHeartBeat 1.15s ease-in-out 1.15s infinite;
    }
    #splash .heart svg {
      width: clamp(40px, 11vw, 60px);
      height: clamp(36px, 10vw, 54px);
      flex-shrink: 0;
      display: block;
    }
    #splash .sub {
      margin-top: 12px;
      font-family: Inter, system-ui, -apple-system, sans-serif;
      font-weight: 500;
      font-size: clamp(13px, 3.6vw, 15.5px);
      color: rgba(255, 255, 255, 0.82);
      letter-spacing: 0.04em;
      opacity: 0;
      transform: translateY(10px);
      animation: slFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.75s forwards;
    }
    #splash .loader-wrap {
      margin-top: 28px;
      width: 148px;
      height: 3px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
      opacity: 0;
      animation: slFadeUp 0.5s ease 0.85s forwards;
    }
    #splash .loader-bar {
      width: 100%;
      height: 100%;
      border-radius: 99px;
      background: linear-gradient(90deg, #5ECF54 0%, #F47B20 100%);
      transform-origin: left center;
      transform: scaleX(0);
      animation: slProgress 1.55s cubic-bezier(0.4, 0, 0.2, 1) 0.85s forwards;
    }

    @keyframes slBgDrift {
      from { transform: scale(1.14); }
      to { transform: scale(1.02); }
    }
    @keyframes slAuraPulse {
      0% { opacity: 0; transform: scale(0.5); }
      60% { opacity: 1; transform: scale(1.05); }
      100% { opacity: 0.85; transform: scale(1); }
    }
    @keyframes slFadeDown {
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slFadeUp {
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slWordLeft {
      0% { opacity: 0; transform: translateX(-36px); filter: blur(6px); }
      100% { opacity: 1; transform: translateX(0); filter: blur(0); }
    }
    @keyframes slWordRight {
      0% { opacity: 0; transform: translateX(36px); filter: blur(6px); }
      100% { opacity: 1; transform: translateX(0); filter: blur(0); }
    }
    @keyframes slHeartReveal {
      0% { width: 0; margin: 0; opacity: 0; transform: scale(0.2) rotate(-14deg); }
      45% { width: clamp(40px, 11vw, 60px); margin: 0 9px; opacity: 1; }
      78% { width: clamp(40px, 11vw, 60px); margin: 0 9px; opacity: 1; transform: scale(1.16) rotate(3deg); }
      100% { width: clamp(40px, 11vw, 60px); margin: 0 9px; opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes slHeartBeat {
      0%, 100% { transform: scale(1); }
      18% { transform: scale(1.12); }
      34% { transform: scale(0.98); }
      50% { transform: scale(1.07); }
    }
    @keyframes slProgress {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const brandHeartSVG = `
    <svg viewBox="0 0 120 112" aria-hidden="true">
      <defs>
        <clipPath id="slHeartClipNew">
          <path d="M60 98 C56 95 10 64 10 34 C10 17 23 6 38 6 C48 6 56 12 60 20 C64 12 72 6 82 6 C97 6 110 17 110 34 C110 64 64 95 60 98 Z"/>
        </clipPath>
        <linearGradient id="slHeartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FF5A56"/>
          <stop offset="55%" stop-color="#E62625"/>
          <stop offset="100%" stop-color="#9A1010"/>
        </linearGradient>
        <linearGradient id="slHeartGloss" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="M60 105 C55 101 5 68 5 36 C5 16 20 3 38 3 C48 3 56 8 60 15 C64 8 72 3 82 3 C100 3 115 16 115 36 C115 68 65 101 60 105 Z" fill="rgba(0,0,0,0.35)"/>
      <path d="M60 103 C55 99 5 66 5 34 C5 14 20 1 38 1 C48 1 56 6 60 13 C64 6 72 1 82 1 C100 1 115 14 115 34 C115 66 65 99 60 103 Z" fill="#ffffff"/>
      <g clip-path="url(#slHeartClipNew)">
        <rect width="120" height="108" fill="url(#slHeartGrad)"/>
        <path d="M2 28 Q 34 38, 66 20" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M4 46 Q 48 56, 98 22" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M16 64 Q 62 72, 114 34" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M32 82 Q 74 86, 112 54" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="60" cy="18" rx="46" ry="16" fill="url(#slHeartGloss)"/>
      </g>
    </svg>
  `;

  const splash = document.createElement('div');
  splash.id = 'splash';
  splash.setAttribute('aria-hidden', 'true');
  splash.innerHTML = `
    <div class="bg"></div>
    <div class="aura"></div>
    <div class="center-box">
      <div class="badge-top"><i class="badge-dot"></i>Свежие роллы · Лесной</div>
      <div class="row">
        <span class="w left">СУШИ</span>
        <span class="heart">${brandHeartSVG}</span>
        <span class="w right">LOVE</span>
      </div>
      <div class="sub">сеть магазинов японской кухни</div>
      <div class="loader-wrap"><div class="loader-bar"></div></div>
    </div>
  `;
  document.body.prepend(splash);

  try {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('soft');
  } catch (e) {}

  let closed = false;
  function closeSplash() {
    if (closed) return;
    closed = true;
    playTapSound();
    splash.classList.add('hide');
    setTimeout(() => {
      splash.remove();
      style.remove();
    }, 680);
  }

  splash.addEventListener('click', closeSplash);
  setTimeout(closeSplash, 2450);
})();
