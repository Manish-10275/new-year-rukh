(() => {
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const total = scenes.length;
  let current = 0;
  let autoTimer = null;
  let typingTimer = null;
  let countdownTimer = null;
  let soundEnabled = false;
  let audioCtx = null;
  let musicLoop = null;
  const litSet = new Set();

  const introGate = document.getElementById('introGate');
  const startWithSound = document.getElementById('startWithSound');
  const startSilent = document.getElementById('startSilent');
  const soundToggle = document.getElementById('soundToggle');
  const reelBar = document.getElementById('reelBar');
  const stageEl = document.getElementById('stage');
  const typedDraft = document.getElementById('typedDraft');
  const chatMock = document.querySelector('.chat-mock');
  const chatCaption = document.getElementById('chatCaption');
  const lanternField = document.getElementById('lanternField');
  const lanternCount = document.getElementById('lanternCount');
  const wishToast = document.getElementById('wishToast');
  const countdownNum = document.getElementById('countdownNum');
  const yearFlipWrap = document.querySelector('.year-flip-wrap');
  const skyWishForm = document.getElementById('skyWishForm');
  const skyWishInput = document.getElementById('skyWishInput');
  const skyWishStatus = document.getElementById('skyWishStatus');
  const launchedLayer = document.getElementById('launchedLayer');
  const copyHandleBtn = document.getElementById('copyHandleBtn');
  const copyStatus = document.getElementById('copyStatus');
  const fireworkBtn = document.getElementById('fireworkBtn');
  const replayBtn = document.getElementById('replayBtn');

  const wishes = [
    { label: 'Wish 01', text: 'Keep smiling like that for your whole entire life.' },
    { label: 'Wish 02', text: 'Lots and lots of delicious chicken, whenever you crave it!' },
    { label: 'Wish 03', text: 'Explore the world freely, one dream destination at a time.' },
    { label: 'Wish 04', text: 'Find your dream land—and feel completely happy there.' },
    { label: 'Wish 05', text: 'Never lose that cute, playful, childish little spark.' }
  ];

  // ---------- Starfield + Fireworks Canvas ----------
  const canvas = document.getElementById('skyCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  const stars = [];
  const particles = [];
  const palette = ['#ffe3a8', '#ffb84d', '#f6b8c4', '#ffffff', '#ffd07a'];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    stars.length = 0;
    const count = Math.min(130, Math.floor((W * H) / 9500));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.7 + 0.35, a: Math.random() * 0.7 + 0.25,
        phase: Math.random() * Math.PI * 2, speed: Math.random() * 0.018 + 0.008
      });
    }
  }

  function launchFirework(x, y, burstCount = 46) {
    const color = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < burstCount; i++) {
      const a = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.22;
      const spd = Math.random() * 4.4 + 1.4;
      particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 1, decay: Math.random() * 0.014 + 0.009,
        size: Math.random() * 2.4 + 1, color
      });
    }
    if (soundEnabled) playChime(660 + Math.random() * 260, 0.036, 0.4);
  }

  function celebrateBurst(times = 3) {
    for (let i = 0; i < times; i++) {
      setTimeout(() => launchFirework(W * (0.2 + Math.random() * 0.6), H * (0.18 + Math.random() * 0.36), 54), i * 380);
    }
  }

  function animateSky() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = s.a * (0.65 + 0.35 * Math.sin(s.phase));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 240, 205, ${alpha.toFixed(3)})`; ctx.fill();
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.042; p.vx *= 0.985; p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateSky);
  }
  window.addEventListener('resize', resize);
  resize();
  animateSky();

  // ---------- Music Box Audio ----------
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playChime(freq, gainLevel = 0.055, duration = 1.6) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const harm = ac.createOscillator();
    const gain = ac.createGain();
    const hg = ac.createGain();
    osc.type = 'sine'; harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.frequency.setValueAtTime(freq * 2, now);
    hg.gain.setValueAtTime(0.18, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain); harm.connect(hg).connect(gain); gain.connect(ac.destination);
    osc.start(now); harm.start(now);
    osc.stop(now + duration + 0.05); harm.stop(now + duration + 0.05);
  }

  const melody = [349.23, 440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440, 523.25, 698.46, 659.25, 523.25, 440, 392, 349.23];
  let noteIdx = 0;

  function startMusic() {
    soundEnabled = true;
    soundToggle.classList.add('playing');
    soundToggle.setAttribute('aria-pressed', 'true');
    ensureAudio();
    if (musicLoop) clearInterval(musicLoop);
    playChime(melody[noteIdx % melody.length], 0.045, 2.0); noteIdx++;
    musicLoop = setInterval(() => {
      if (!soundEnabled) return;
      playChime(melody[noteIdx % melody.length], 0.042, 2.0);
      if (noteIdx % 4 === 0) playChime(melody[noteIdx % melody.length] / 2, 0.025, 2.8);
      noteIdx++;
    }, 900);
  }

  function stopMusic() {
    soundEnabled = false;
    soundToggle.classList.remove('playing');
    soundToggle.setAttribute('aria-pressed', 'false');
    if (musicLoop) { clearInterval(musicLoop); musicLoop = null; }
  }
  soundToggle.addEventListener('click', () => (soundEnabled ? stopMusic() : startMusic()));

  // ---------- Build Live Top Story Reel ----------
  const reelFills = [];
  scenes.forEach(() => {
    const seg = document.createElement('div');
    seg.className = 'reel-seg';
    const fill = document.createElement('span');
    fill.className = 'reel-fill';
    seg.appendChild(fill);
    reelBar.appendChild(seg);
    reelFills.push(fill);
  });

  function updateReel(idx, durationMs) {
    reelFills.forEach((fill, i) => {
      fill.style.transition = 'none';
      if (i < idx) {
        fill.style.width = '100%';
      } else if (i === idx) {
        fill.style.width = '0%';
        void fill.offsetWidth;
        if (durationMs && durationMs > 0) {
          fill.style.transition = `width ${durationMs}ms linear`;
          fill.style.width = '100%';
        } else {
          fill.style.transition = 'width 0.4s ease';
          fill.style.width = '100%';
        }
      } else {
        fill.style.width = '0%';
      }
    });
  }

  // Subtle parallax drift
  window.addEventListener('pointermove', (e) => {
    const dx = (e.clientX / window.innerWidth - 0.5) * -9;
    const dy = (e.clientY / window.innerHeight - 0.5) * -7;
    stageEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  });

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
          launchFirework(rect.left + rect.width / 2, rect.top + rect.height / 3, 26);
        }
        wishToast.textContent = w.text;
        if (soundEnabled) playChime(523.25 + idx * 80, 0.08, 1.4);
        if (litSet.size === wishes.length) {
          celebrateBurst(3);
          clearAuto();
          autoTimer = setTimeout(() => goTo(current + 1), 2600);
        }
      });
      lanternField.appendChild(btn);
    });
  }
  buildLanterns();

  // ---------- Chat Draft Animation ----------
  function runDraftTyping() {
    clearInterval(typingTimer);
    chatMock.classList.remove('rejected');
    chatCaption.textContent = 'Staring at that blinking cursor...';
    const message = 'Happy New Year 2027 Rukh!! Wishing u all the best :)';
    let i = 0;
    typedDraft.textContent = '';
    typingTimer = setInterval(() => {
      typedDraft.textContent = message.slice(0, i++);
      if (i > message.length) {
        clearInterval(typingTimer);
        setTimeout(() => {
          chatMock.classList.add('rejected');
          chatCaption.textContent = 'Nope. Way too plain for someone as wonderful as you.';
          if (soundEnabled) playChime(330, 0.06, 0.5);
        }, 900);
      }
    }, 68);
  }

  // ---------- Countdown Beat ----------
  function runCountdown() {
    clearInterval(countdownTimer);
    let n = 3;
    countdownNum.textContent = '3';
    countdownNum.classList.add('pop');
    setTimeout(() => countdownNum.classList.remove('pop'), 350);
    if (soundEnabled) playChime(440, 0.06, 0.9);
    countdownTimer = setInterval(() => {
      n--;
      if (n <= 0) {
        clearInterval(countdownTimer);
        countdownNum.textContent = '✦';
        celebrateBurst(2);
        return;
      }
      countdownNum.textContent = String(n);
      countdownNum.classList.add('pop');
      setTimeout(() => countdownNum.classList.remove('pop'), 350);
      if (soundEnabled) playChime(n === 2 ? 523.25 : 659.25, 0.07, 1.0);
    }, 2100);
  }

  // ---------- Auto-play Film Engine ----------
  function clearAuto() {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  }

  function scheduleScene(ms) {
    clearAuto();
    autoTimer = setTimeout(() => {
      if (current < total - 1) goTo(current + 1);
    }, ms);
  }

  function goTo(index) {
    clearAuto();
    clearInterval(typingTimer);
    clearInterval(countdownTimer);
    current = Math.max(0, Math.min(total - 1, index));
    scenes.forEach((sc, i) => sc.classList.toggle('active', i === current));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const active = scenes[current];
    const kind = active.dataset.scene || '';
    const isInteractive = active.dataset.interactive === 'true';
    const dur = Number(active.dataset.duration || 0);

    updateReel(current, isInteractive ? 0 : dur);

    if (kind === 'chat') runDraftTyping();
    if (kind === 'countdown') runCountdown();
    if (kind === 'flip') {
      yearFlipWrap.classList.remove('flipped');
      setTimeout(() => { yearFlipWrap.classList.add('flipped'); celebrateBurst(5); }, 650);
    }
    if (kind === 'hero') celebrateBurst(2);
    if (kind === 'finale') celebrateBurst(4);
    if (current === 9) celebrateBurst(2);

    if (!isInteractive && dur > 0) scheduleScene(dur);
  }

  // Reset hero scene timer if Rukh is typing her secret wish
  skyWishInput.addEventListener('focus', () => {
    if (scenes[current].dataset.scene === 'hero') {
      clearAuto();
      updateReel(current, 0);
    }
  });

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
    skyWishStatus.textContent = 'Sent up to the 2027 stars. Moving to the finale in a moment...';
    celebrateBurst(3);
    if (soundEnabled) playChime(783.99, 0.08, 1.8);
    setTimeout(() => floater.remove(), 6700);
    scheduleScene(5000);
  });

  copyHandleBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('@i_m_manish_chouhan');
      copyStatus.textContent = 'Copied @i_m_manish_chouhan — ready for your story!';
    } catch {
      copyStatus.textContent = 'Mention @i_m_manish_chouhan on your story!';
    }
    if (soundEnabled) playChime(659.25, 0.06, 0.9);
  });

  fireworkBtn.addEventListener('click', () => celebrateBurst(5));

  replayBtn.addEventListener('click', () => {
    litSet.clear();
    lanternCount.textContent = '0';
    wishToast.textContent = 'The film pauses here until you light all five.';
    buildLanterns();
    goTo(0);
  });

  startWithSound.addEventListener('click', () => {
    introGate.classList.add('hidden');
    startMusic();
    goTo(0);
  });
  startSilent.addEventListener('click', () => {
    introGate.classList.add('hidden');
    goTo(0);
  });
})();
