(function () {
  const host = 'https://' + 'i.ibb.co';
  const path = '/QFXL27sb/IMG-9341.jpg';
  const BG = host + path;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let soundPlayed = false;

  function playGlassSignature() {
    if (!AudioCtx || soundPlayed) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (audioCtx.state !== 'running') return;
      soundPlayed = true;

      const t = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.65, t);
      master.connect(audioCtx.destination);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(3400, t + 0.5);
      filter.Q.setValueAtTime(1.2, t);
      filter.connect(master);

      // Теплый саб-импульс (бархатный удар)
      const subOsc = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(110, t);
      subOsc.frequency.exponentialRampToValueAtTime(52, t + 0.45);
      subGain.gain.setValueAtTime(0.0001, t);
      subGain.gain.linearRampToValueAtTime(0.22, t + 0.02);
      subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      subOsc.connect(subGain);
      subGain.connect(master);
      subOsc.start(t);
      subOsc.stop(t + 0.6);

      // Стеклянный теплый аккорд Fmaj9 (F4, A4, C5, E5, G5) с мягким детюном
      const chord = [
        { freq: 349.23, delay: 0.03, dur: 1.15, vol: 0.045 },
        { freq: 440.00, delay: 0.09, dur: 1.15, vol: 0.042 },
        { freq: 523.25, delay: 0.15, dur: 1.20, vol: 0.045 },
        { freq: 659.25, delay: 0.21, dur: 1.25, vol: 0.040 },
        { freq: 783.99, delay: 0.28, dur: 1.35, vol: 0.035 }
      ];

      chord.forEach(n => {
        [-3, 3].forEach(detune => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(n.freq, t + n.delay);
          osc.detune.setValueAtTime(detune, t + n.delay);

          gain.gain.setValueAtTime(0.0001, t + n.delay);
          gain.gain.linearRampToValueAtTime(n.vol, t + n.delay + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + n.delay + n.dur);

          osc.connect(gain);
          gain.connect(filter);
          osc.start(t + n.delay);
          osc.stop(t + n.delay + n.dur + 0.05);
        });
      });
    } catch (e) {}
  }

  function playWhooshOut() {
    if (!AudioCtx) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state !== 'running') return;
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.18);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    } catch (e) {}
  }

  playGlassSignature();

  const unlockEvents = ['pointerdown', 'touchstart', 'keydown'];
  function onFirstTouch() {
    playGlassSignature();
    unlockEvents.forEach(ev => document.removeEventListener(ev, onFirstTouch));
  }
  unlockEvents.forEach(ev => document.addEventListener(ev, onFirstTouch, { once: true, passive: true }));

  const css = `
    #splash {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #060D09;
      overflow: hidden;
      clip-path: inset(0 0 0 0 round 0px);
      transition:
        clip-path 0.72s cubic-bezier(0.76, 0, 0.24, 1),
        opacity 0.55s ease 0.18s,
        transform 0.72s cubic-bezier(0.76, 0, 0.24, 1),
        visibility 0.75s;
    }
    #splash.hide {
      clip-path: inset(0 0 100% 0 round 0px);
      transform: scale(0.96);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
    #splash .bg {
      position: absolute;
      inset: -6%;
      background:
        radial-gradient(circle at 50% 45%, rgba(16, 42, 28, 0.35) 0%, rgba(6, 13, 9, 0.92) 70%, #040906 100%),
        url('${BG}') center/cover no-repeat;
      filter: saturate(1.1) contrast(1.06) brightness(0.65);
      transform: scale(1.16);
      animation: slBgPan 2.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    #splash .mesh-glow {
      position: absolute;
      width: 340px;
      height: 340px;
      border-radius: 50%;
      background: conic-gradient(from 90deg, rgba(94, 207, 84, 0.22), rgba(244, 123, 32, 0.14), rgba(230, 38, 37, 0.18), rgba(94, 207, 84, 0.22));
      filter: blur(44px);
      opacity: 0;
      animation: slMeshSpin 4s linear infinite, slMeshFade 1.4s ease forwards;
      pointer-events: none;
    }
    #splash .stage {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 0 20px;
    }
    #splash .emblem {
      position: relative;
      width: 96px;
      height: 92px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 22px;
      opacity: 0;
      transform: scale(0.4) translateY(18px);
      animation: slEmblemIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.08s forwards;
    }
    #splash .emblem-ring {
      position: absolute;
      inset: -12px;
      border-radius: 50%;
      border: 1.5px solid rgba(94, 207, 84, 0.38);
      opacity: 0;
      transform: scale(0.7);
      animation: slRingWave 1.6s cubic-bezier(0.16, 1, 0.3, 1) 0.35s forwards;
    }
    #splash .emblem svg {
      width: 84px;
      height: 78px;
      display: block;
      filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.65));
      animation: slFloat 2.6s ease-in-out 0.9s infinite;
    }
    #splash .emblem-shine {
      animation: slShineMove 1.4s cubic-bezier(0.25, 1, 0.5, 1) 0.55s forwards;
    }
    #splash .title-mask {
      overflow: hidden;
      padding: 2px 6px;
    }
    #splash .title {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-family: Unbounded, Inter, system-ui, sans-serif;
      font-weight: 800;
      font-size: clamp(28px, 8.2vw, 42px);
      letter-spacing: 0.06em;
      color: #FFFFFF;
      transform: translateY(115%);
      opacity: 0;
      animation: slMaskUp 0.78s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards;
    }
    #splash .title span:last-child {
      background: linear-gradient(180deg, #FFFFFF 0%, #D5F5D2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    #splash .sub-mask {
      overflow: hidden;
      margin-top: 8px;
    }
    #splash .sub {
      font-family: Inter, system-ui, -apple-system, sans-serif;
      font-weight: 500;
      font-size: 13.5px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.68);
      transform: translateY(110%);
      opacity: 0;
      animation: slMaskUp 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.44s forwards;
    }
    #splash .pill {
      margin-top: 26px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      font-family: Inter, system-ui, sans-serif;
      font-size: 12px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.88);
      opacity: 0;
      transform: translateY(10px);
      animation: slPillIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.62s forwards;
    }
    #splash .pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #5ECF54;
      box-shadow: 0 0 10px #5ECF54;
    }

    @keyframes slBgPan {
      from { transform: scale(1.16); }
      to { transform: scale(1.03); }
    }
    @keyframes slMeshSpin {
      to { transform: rotate(360deg); }
    }
    @keyframes slMeshFade {
      to { opacity: 0.95; }
    }
    @keyframes slEmblemIn {
      0% { opacity: 0; transform: scale(0.4) translateY(18px); }
      65% { opacity: 1; transform: scale(1.05) translateY(-2px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes slRingWave {
      0% { opacity: 0.75; transform: scale(0.75); }
      100% { opacity: 0; transform: scale(1.55); }
    }
    @keyframes slFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }
    @keyframes slShineMove {
      0% { transform: translateX(-140px) skewX(-22deg); }
      100% { transform: translateX(180px) skewX(-22deg); }
    }
    @keyframes slMaskUp {
      0% { opacity: 0; transform: translateY(115%); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes slPillIn {
      to { opacity: 1; transform: translateY(0); }
    }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const emblemSVG = `
    <svg viewBox="0 0 120 112" aria-hidden="true">
      <defs>
        <clipPath id="slEmblemClip">
          <path d="M60 98 C56 95 10 64 10 34 C10 17 23 6 38 6 C48 6 56 12 60 20 C64 12 72 6 82 6 C97 6 110 17 110 34 C110 64 64 95 60 98 Z"/>
        </clipPath>
        <linearGradient id="slRuby3d" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FF5E5A"/>
          <stop offset="50%" stop-color="#E62625"/>
          <stop offset="100%" stop-color="#8F0E0E"/>
        </linearGradient>
        <linearGradient id="slGlossTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="slSweep" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="M60 106 C55 102 5 69 5 37 C5 17 20 4 38 4 C48 4 56 9 60 16 C64 9 72 4 82 4 C100 4 115 17 115 37 C115 69 65 102 60 106 Z" fill="rgba(0,0,0,0.45)"/>
      <path d="M60 103 C55 99 5 66 5 34 C5 14 20 1 38 1 C48 1 56 6 60 13 C64 6 72 1 82 1 C100 1 115 14 115 34 C115 66 65 99 60 103 Z" fill="#FFFFFF"/>
      <g clip-path="url(#slEmblemClip)">
        <rect width="120" height="108" fill="url(#slRuby3d)"/>
        <path d="M2 28 Q 34 38, 66 20" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M4 46 Q 48 56, 98 22" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M16 64 Q 62 72, 114 34" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M32 82 Q 74 86, 112 54" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="60" cy="18" rx="46" ry="16" fill="url(#slGlossTop)"/>
        <rect class="emblem-shine" x="-60" y="0" width="44" height="112" fill="url(#slSweep)"/>
      </g>
    </svg>
  `;

  const splash = document.createElement('div');
  splash.id = 'splash';
  splash.setAttribute('aria-hidden', 'true');
  splash.innerHTML = `
    <div class="bg"></div>
    <div class="mesh-glow"></div>
    <div class="stage">
      <div class="emblem">
        <div class="emblem-ring"></div>
        ${emblemSVG}
      </div>
      <div class="title-mask">
        <div class="title"><span>СУШИ</span><span>LOVE</span></div>
      </div>
      <div class="sub-mask">
        <div class="sub">Японская кухня · Лесной</div>
      </div>
      <div class="pill"><i class="pill-dot"></i>Готовим с любовью</div>
    </div>
  `;
  document.body.prepend(splash);

  try {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
  } catch (e) {}

  let closed = false;
  function closeSplash(withTap) {
    if (closed) return;
    closed = true;
    if (withTap) playWhooshOut();
    splash.classList.add('hide');
    setTimeout(() => {
      splash.remove();
      style.remove();
    }, 760);
  }

  splash.addEventListener('click', () => closeSplash(true));
  setTimeout(() => closeSplash(false), 2150);
})();
