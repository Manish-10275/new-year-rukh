(() => {
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const totalScenes = scenes.length;
  let current = 0;
  let autoTimer = null;
  let typingTimer = null;
  let soundEnabled = false;
  let audioCtx = null;
  let musicLoop = null;
  let draftRejected = false;
  const litSet = new Set();

  const introGate = document.getElementById('introGate');
  const startWithSound = document.getElementById('startWithSound');
  const startSilent = document.getElementById('startSilent');
  const soundToggle = document.getElementById('soundToggle');
  const progressDots = document.getElementById('progressDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const autoHint = document.getElementById('autoHint');
  const typedDraft = document.getElementById('typedDraft');
  const sendDraftBtn = document.getElementById('sendDraftBtn');
  const chatMock = document.querySelector('.chat-mock');
  const chatCaption = document.getElementById('chatCaption');
  const lanternField = document.getElementById('lanternField');
  const lanternCount = document.getElementById('lanternCount');
  const wishToast = document.getElementById('wishToast');
  const lanternContinueBtn = document.getElementById('lanternContinueBtn');
  const yearFlipWrap = document.querySelector('.year-flip-wrap');
  const skyWishForm = document.getElementById('skyWishForm');
  const skyWishInput = document.getElementById('skyWishInput');
  const skyWishStatus = document.getElementById('skyWishStatus');
  const launchedLayer = document.getElementById('launchedLayer');
  const fireworkBtn = document.getElementById('fireworkBtn');
  const replayBtn = document.getElementById('replayBtn');
  const reelBar = document.getElementById('reelBar');
  const copyHandleBtn = document.getElementById('copyHandleBtn');
  const copyStatus = document.getElementById('copyStatus');
  const stageEl = document.getElementById('stage');

  const wishes = [
    { label: 'Wish 01', text: 'Soft mornings with warm tea and zero rush.' },
    { label: 'Wish 02', text: 'Laughter so genuine it makes your cheeks ache.' },
    { label: 'Wish 03', text: 'Brave leaps that turn out even brighter than imagined.' },
    { label: 'Wish 04', text: 'Calm hearts, loyal friends, and skies full of kindness.' },
    { label: 'Wish 05', text: 'Unexpected magic finding you right when you need it most.' }
  ];

  // ---------- Ambient Starfield + Fireworks Canvas ----------
  const canvas = document.getElementById('skyCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  const stars = [];
  const particles = [];
  const fireworkPalette = ['#ffe3a8', '#ffb84d', '#f6b8c4', '#ffffff', '#ffd07a'];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    stars.length = 0;
    const count = Math.min(130, Math.floor((W * H) / 9500));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.7 + 0.35,
        a: Math.random() * 0.7 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.008
      });
    }
  }

  function launchFirework(x, y, burstCount = 46) {
    const color = fireworkPalette[Math.floor(Math.random() * fireworkPalette.length)];
    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.22;
      const speed = Math.random() * 4.4 + 1.4;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: Math.random() * 0.014 + 0.009,
        size: Math.random() * 2.4 + 1,
        color
      });
    }
    if (soundEnabled) playChime(660 + Math.random() * 260, 0.04, 0.35);
  }

  function celebrateBurst(times = 3) {
    for (let i = 0; i < times; i++) {
      setTimeout(() => {
        launchFirework(W * (0.2 + Math.random() * 0.6), H * (0.18 + Math.random() * 0.36), 54);
      }, i * 360);
    }
  }

  function animateSky() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = s.a * (0.65 + 0.35 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 240, 205, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.042;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateSky);
  }

  window.addEventListener('resize', resize);
  resize();
  animateSky();

  // ---------- Synthesized Music Box Audio ----------
  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playChime(freq, gainLevel = 0.06, duration = 1.4) {
    const ctxAudio = ensureAudio();
    if (!ctxAudio) return;
    const now = ctxAudio.currentTime;
    const osc = ctxAudio.createOscillator();
    const harm = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = 'sine';
    harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctxAudio.createGain();
    harmGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    harm.connect(harmGain).connect(gain);
    gain.connect(ctxAudio.destination);
    osc.start(now);
    harm.start(now);
    osc.stop(now + duration + 0.05);
    harm.stop(now + duration + 0.05);
  }

  const melody = [349.23, 440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440, 523.25, 698.46, 659.25, 523.25, 440, 392, 349.23];
  let noteIdx = 0;

  function startMusic() {
    soundEnabled = true;
    soundToggle.classList.add('playing');
    soundToggle.setAttribute('aria-pressed', 'true');
    ensureAudio();
    if (musicLoop) clearInterval(musicLoop);
    playChime(melody[noteIdx % melody.length], 0.045, 1.8);
    noteIdx++;
    musicLoop = setInterval(() => {
      if (!soundEnabled) return;
      playChime(melody[noteIdx % melody.length], 0.042, 1.8);
      if (noteIdx % 4 === 0) playChime(melody[noteIdx % melody.length] / 2, 0.025, 2.6);
      noteIdx++;
    }, 820);
  }

  function stopMusic() {
    soundEnabled = false;
    soundToggle.classList.remove('playing');
    soundToggle.setAttribute('aria-pressed', 'false');
    if (musicLoop) {
      clearInterval(musicLoop);
      musicLoop = null;
    }
  }

  soundToggle.addEventListener('click', () => {
    if (soundEnabled) stopMusic();
    else startMusic();
  });

  // ---------- Progress Dots & Cinematic Reel Bar ----------
  scenes.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.className = 'progress-dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to scene ${idx + 1}`);
    dot.addEventListener('click', () => goTo(idx));
    progressDots.appendChild(dot);

    const seg = document.createElement('div');
    seg.className = 'reel-seg';
    seg.innerHTML = '<span class="reel-fill"></span>';
    reelBar.appendChild(seg);
  });

  function updateHud() {
    const dots = progressDots.querySelectorAll('.progress-dot');
    dots.forEach((d, idx) => {
      d.classList.toggle('active', idx === current);
      d.classList.toggle('done', idx < current);
    });
    reelBar.querySelectorAll('.reel-seg').forEach((seg, idx) => {
      seg.classList.toggle('filled', idx <= current);
    });
    prevBtn.disabled = current === 0;
    nextBtn.style.visibility = current === totalScenes - 1 ? 'hidden' : 'visible';
    if (current === 4) autoHint.textContent = 'Light all 5 lanterns to continue';
    else if (current >= 5) autoHint.textContent = 'Take your time here';
    else autoHint.textContent = 'Tap Next anytime to skip ahead';
  }

  // Subtle parallax drift on desktop pointer move
  window.addEventListener('pointermove', (e) => {
    const dx = (e.clientX / window.innerWidth - 0.5) * -10;
    const dy = (e.clientY / window.innerHeight - 0.5) * -8;
    stageEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  });

  // Instagram handle copy
  if (copyHandleBtn) {
    copyHandleBtn.addEventListener('click', async () => {
      const handle = '@i_m_manish_chouhan';
      try {
        await navigator.clipboard.writeText(handle);
        copyStatus.textContent = 'Copied @i_m_manish_chouhan — ready for your story!';
      } catch {
        copyStatus.textContent = 'Mention @i_m_manish_chouhan on your story!';
      }
      if (soundEnabled) playChime(659.25, 0.06, 0.8);
    });
  }

  // ---------- Interactive Lanterns ----------
  function buildLanterns() {
    lanternField.innerHTML = '';
    wishes.forEach((w, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wish-lantern';
      btn.setAttribute('aria-label', `Open ${w.label}`);
      btn.innerHTML = `
        <svg viewBox="0 0 80 104" fill="none">
          <path d="M40 10C25 10 16 25 18 45C20 61 26 73 29 77H51C54 73 60 61 62 45C64 25 55 10 40 10Z" fill="url(#lantern-${idx})" stroke="#ffe3a8" stroke-opacity="0.7" stroke-width="1.4"/>
          <ellipse cx="40" cy="77" rx="11" ry="3.5" fill="#3a2315"/>
          <ellipse cx="40" cy="77" rx="5" ry="2" fill="#fff0bd"/>
          <path d="M36 79L34 92M44 79L46 92" stroke="#ffb84d" stroke-opacity="0.6" stroke-width="1.2" stroke-linecap="round"/>
          <defs>
            <radialGradient id="lantern-${idx}" cx="50%" cy="68%" r="60%">
              <stop offset="0%" stop-color="#fff4c7"/>
              <stop offset="50%" stop-color="#ffb84d"/>
              <stop offset="100%" stop-color="#b6503b"/>
            </radialGradient>
          </defs>
        </svg>
        <span class="lantern-label">${w.label}</span>
      `;
      btn.addEventListener('click', () => {
        if (!litSet.has(idx)) {
          litSet.add(idx);
          btn.classList.add('lit');
          lanternCount.textContent = String(litSet.size);
          const rect = btn.getBoundingClientRect();
          launchFirework(rect.left + rect.width / 2, rect.top + rect.height / 3, 24);
        }
        wishToast.textContent = w.text;
        if (soundEnabled) playChime(523.25 + idx * 80, 0.08, 1.3);
        if (litSet.size === wishes.length) {
          lanternContinueBtn.classList.add('show');
          celebrateBurst(2);
        }
      });
      lanternField.appendChild(btn);
    });
  }
  buildLanterns();

  lanternContinueBtn.addEventListener('click', () => goTo(5));

  // ---------- Scene 2: Fake Typing Chat ----------
  function runDraftTyping() {
    clearInterval(typingTimer);
    draftRejected = false;
    chatMock.classList.remove('rejected');
    chatCaption.textContent = 'Tap Send or watch what happens...';
    const message = 'Happy New Year 2027 Rukh!! Wishing u all the best :)';
    let i = 0;
    typedDraft.textContent = '';
    typingTimer = setInterval(() => {
      typedDraft.textContent = message.slice(0, i);
      i++;
      if (i > message.length) {
        clearInterval(typingTimer);
        setTimeout(() => {
          if (current === 2 && !draftRejected) rejectDraft();
        }, 700);
      }
    }, 52);
  }

  function rejectDraft() {
    if (draftRejected) return;
    draftRejected = true;
    clearInterval(typingTimer);
    chatMock.classList.add('rejected');
    chatCaption.textContent = 'Nope. Way too plain for someone as wonderful as you.';
    if (soundEnabled) playChime(330, 0.07, 0.45);
    scheduleAuto(2500);
  }

  sendDraftBtn.addEventListener('click', rejectDraft);

  // ---------- Scene Transitions ----------
  function clearAuto() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
  }

  function scheduleAuto(delay) {
    clearAuto();
    autoTimer = setTimeout(() => {
      if (current < totalScenes - 1) goTo(current + 1);
    }, delay);
  }

  function goTo(index) {
    clearAuto();
    clearInterval(typingTimer);
    current = Math.max(0, Math.min(totalScenes - 1, index));
    scenes.forEach((sc, i) => sc.classList.toggle('active', i === current));
    updateHud();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (current === 0) scheduleAuto(4300);
    else if (current === 1) scheduleAuto(4000);
    else if (current === 2) runDraftTyping();
    else if (current === 3) {
      celebrateBurst(1);
      scheduleAuto(4400);
    } else if (current === 4) {
      // Wait for user to light lanterns
    } else if (current === 5) {
      yearFlipWrap.classList.remove('flipped');
      setTimeout(() => {
        yearFlipWrap.classList.add('flipped');
        celebrateBurst(4);
      }, 480);
    } else if (current === 6) {
      celebrateBurst(3);
    }
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  document.addEventListener('keydown', (e) => {
    if (!introGate.classList.contains('hidden')) return;
    if (document.activeElement === skyWishInput) return;
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
  });

  // Secret sky wish launcher
  skyWishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = skyWishInput.value.trim();
    if (!val) {
      skyWishStatus.textContent = 'Write a tiny wish first, even just two words.';
      return;
    }
    const floater = document.createElement('div');
    floater.className = 'launched-wish';
    floater.style.left = `${28 + Math.random() * 44}%`;
    floater.textContent = `✦ ${val}`;
    launchedLayer.appendChild(floater);
    skyWishInput.value = '';
    skyWishStatus.textContent = 'Sent up to the 2027 stars. Fingers crossed for you!';
    celebrateBurst(2);
    if (soundEnabled) playChime(783.99, 0.08, 1.8);
    setTimeout(() => floater.remove(), 6700);
  });

  fireworkBtn.addEventListener('click', () => celebrateBurst(5));

  replayBtn.addEventListener('click', () => {
    litSet.clear();
    lanternCount.textContent = '0';
    wishToast.textContent = 'Tap any glowing lantern above to open its note.';
    lanternContinueBtn.classList.remove('show');
    buildLanterns();
    goTo(0);
  });

  function begin(withSound) {
    introGate.classList.add('hidden');
    if (withSound) startMusic();
    goTo(0);
  }

  startWithSound.addEventListener('click', () => begin(true));
  startSilent.addEventListener('click', () => begin(false));
  updateHud();
})();
