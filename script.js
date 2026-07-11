/* =============================================================
   JANANI ❤️ FOREVER LOVE — SCRIPT
   Handles: intro sequence, ambient hearts/sparkles, cursor trail,
   scroll reveals, the impossible-to-click NO button, the YES
   celebration + heart burst, countdown, rotating quotes, and the
   optional music toggle.
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     0. SHARED HELPERS
  ============================================================ */
  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ============================================================
     1. INTRO / LANDING SEQUENCE
  ============================================================ */
  const intro = document.getElementById('intro');
  const introConfetti = document.getElementById('introConfetti');
  const introLoaderFill = document.getElementById('introLoaderFill');
  const enterBtn = document.getElementById('enterBtn');
  const site = document.getElementById('site');

  // Prevent background scroll while the intro is showing
  document.body.style.overflow = 'hidden';

  // Build a burst of falling confetti pieces for the intro
  function spawnIntroConfetti(count = 50) {
    const colors = ['#ff6f9c', '#e8b4b8', '#b76e79', '#fff', '#d9b382'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      const size = rand(6, 12);
      piece.className = 'confetti-piece';
      piece.style.left = `${rand(0, 100)}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * rand(0.4, 1)}px`;
      piece.style.background = pick(colors);
      piece.style.animationDuration = `${rand(3.5, 6.5)}s`;
      piece.style.animationDelay = `${rand(0, 1.5)}s`;
      piece.style.opacity = rand(0.6, 1).toFixed(2);
      introConfetti.appendChild(piece);
    }
  }
  spawnIntroConfetti();

  // Animate the loader bar filling up
  requestAnimationFrame(() => {
    setTimeout(() => { introLoaderFill.style.width = '100%'; }, 150);
  });

  // Dismiss the intro and reveal the main site
  let introDismissed = false;
  function dismissIntro() {
    if (introDismissed) return;
    introDismissed = true;
    intro.classList.add('intro--hide');
    document.body.style.overflow = '';
    site.classList.add('site--visible');
    // Kick off scroll-reveal + counter + quotes only once the site is visible
    initScrollReveal();
    startCounter();
    startQuoteRotation();
  }

  enterBtn.addEventListener('click', dismissIntro);
  // Auto-reveal shortly after the grand entrance plays, even if the
  // user doesn't press the button
  setTimeout(dismissIntro, 6200);

  /* ============================================================
     2. AMBIENT BACKGROUND — FLOATING HEARTS & SPARKLES
  ============================================================ */
  const heartsField = document.getElementById('heartsField');
  const sparkleField = document.getElementById('sparkleField');
  const heartGlyphs = ['❤', '💕', '💖', '💗', '♥'];

  function spawnFloatingHeart() {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = pick(heartGlyphs);
    const size = rand(14, 30);
    const duration = rand(9, 18);
    const drift = rand(-60, 60);

    heart.style.left = `${rand(0, 100)}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.setProperty('--drift', `${drift}px`);

    heartsField.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000 + 200);
  }

  function spawnSparkle() {
    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    const size = rand(2, 5);
    const duration = rand(2, 4.5);

    sparkle.style.left = `${rand(0, 100)}%`;
    sparkle.style.top = `${rand(0, 100)}%`;
    sparkle.style.width = `${size}px`;
    sparkle.style.height = `${size}px`;
    sparkle.style.animationDuration = `${duration}s`;

    sparkleField.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), duration * 1000 + 200);
  }

  // Keep a gentle, continuous stream of hearts and sparkles going
  setInterval(spawnFloatingHeart, 750);
  setInterval(spawnSparkle, 350);
  // Seed a few immediately so the page doesn't feel empty on load
  for (let i = 0; i < 10; i++) setTimeout(spawnFloatingHeart, i * 200);
  for (let i = 0; i < 20; i++) setTimeout(spawnSparkle, i * 80);

  /* ============================================================
     3. CUSTOM CURSOR HEART TRAIL
  ============================================================ */
  const cursorHeart = document.getElementById('cursorHeart');
  let cursorFadeTimeout;
  let usingTouch = false;

  function showCursorHeart(x, y) {
    cursorHeart.style.left = `${x}px`;
    cursorHeart.style.top = `${y}px`;
    cursorHeart.style.opacity = '0.85';
    cursorHeart.style.transform = 'translate(-50%, -50%) scale(1)';
    clearTimeout(cursorFadeTimeout);
    cursorFadeTimeout = setTimeout(() => {
      cursorHeart.style.opacity = '0';
      cursorHeart.style.transform = 'translate(-50%, -50%) scale(0.6)';
    }, 350);
  }

  window.addEventListener('mousemove', (e) => {
    if (usingTouch) return;
    showCursorHeart(e.clientX, e.clientY);
  });
  window.addEventListener('touchstart', () => { usingTouch = true; }, { passive: true });

  /* ============================================================
     4. SCROLL REVEAL ANIMATIONS
  ============================================================ */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ============================================================
     5. THE IMPOSSIBLE-TO-CLICK "NO" BUTTON
  ============================================================ */
  const noBtn = document.getElementById('noBtn');
  const yesBtn = document.getElementById('yesBtn');
  const taunt = document.getElementById('taunt');
  const proposalCard = document.querySelector('.proposal-card');

  const taunts = [
    'Are you sure? 😘',
    'Think again ❤️',
    'No is not an option 😍',
    'Your heart already knows the answer 💕',
    'Nice try! 😄',
    'Catch me if you can 💫'
  ];

  const DODGE_RADIUS = 130; // px — how close the cursor can get before it flees

  function showTaunt() {
    taunt.textContent = pick(taunts);
    taunt.classList.remove('taunt--show');
    // Force reflow so the animation can restart even with the same text
    void taunt.offsetWidth;
    taunt.classList.add('taunt--show');
  }

  function moveNoButtonRandomly() {
    const margin = 24;
    const btnW = noBtn.offsetWidth || 140;
    const btnH = noBtn.offsetHeight || 56;

    const maxX = window.innerWidth - btnW - margin;
    const maxY = window.innerHeight - btnH - margin;

    const newX = rand(margin, Math.max(margin + 1, maxX));
    const newY = rand(margin, Math.max(margin + 1, maxY));

    // Switch to viewport-fixed positioning so it can roam the whole
    // screen, not just the card it started in
    noBtn.style.position = 'fixed';
    noBtn.style.left = `${newX}px`;
    noBtn.style.top = `${newY}px`;
  }

  function distanceToButton(clientX, clientY) {
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.hypot(clientX - cx, clientY - cy);
  }

  // Desktop: flee whenever the cursor gets close
  window.addEventListener('mousemove', (e) => {
    if (distanceToButton(e.clientX, e.clientY) < DODGE_RADIUS) {
      moveNoButtonRandomly();
    }
  });

  // Mobile / touch: there's no hover, so the button hops away on its
  // own every couple of seconds, and instantly flees + taunts if
  // someone manages to tap near it
  setInterval(() => {
    if (usingTouch) moveNoButtonRandomly();
  }, 1800);

  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    showTaunt();
    moveNoButtonRandomly();
  }, { passive: false });

  // Safety net: if it's somehow clicked, it still never "wins" —
  // just dodge again and tease
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showTaunt();
    moveNoButtonRandomly();
  });

  // Keep the button within bounds if the window is resized
  window.addEventListener('resize', () => {
    if (noBtn.style.position === 'fixed') moveNoButtonRandomly();
  });

  /* ============================================================
     6. YES BUTTON — CELEBRATION + LOVE LETTER
  ============================================================ */
  const celebration = document.getElementById('celebration');
  const celebrationBurst = document.getElementById('celebrationBurst');
  const closeCelebration = document.getElementById('closeCelebration');

  function spawnBurstHearts(count = 70) {
    const glyphs = ['❤️', '💖', '💕', '💗', '💘', '✨'];
    for (let i = 0; i < count; i++) {
      const heart = document.createElement('span');
      heart.className = 'burst-heart';
      heart.textContent = pick(glyphs);

      const angle = rand(0, Math.PI * 2);
      const distance = rand(120, 520);
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      const rot = rand(-360, 360);
      const duration = rand(1.4, 2.6);
      const size = rand(16, 34);

      heart.style.left = '50%';
      heart.style.top = '50%';
      heart.style.fontSize = `${size}px`;
      heart.style.setProperty('--tx', `${tx}px`);
      heart.style.setProperty('--ty', `${ty}px`);
      heart.style.setProperty('--rot', `${rot}deg`);
      heart.style.animationDuration = `${duration}s`;
      heart.style.animationDelay = `${rand(0, 0.3)}s`;

      celebrationBurst.appendChild(heart);
      setTimeout(() => heart.remove(), (duration + 0.3) * 1000 + 200);
    }
  }

  function openCelebration() {
    celebration.classList.add('celebration--show');
    celebration.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    spawnBurstHearts(70);
    // Keep a light shower of hearts going while the letter is open
    burstInterval = setInterval(() => spawnBurstHearts(18), 1000);
  }

  let burstInterval;
  function closeCelebrationOverlay() {
    celebration.classList.remove('celebration--show');
    celebration.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    clearInterval(burstInterval);
  }

  yesBtn.addEventListener('click', openCelebration);
  closeCelebration.addEventListener('click', closeCelebrationOverlay);
  celebration.addEventListener('click', (e) => {
    if (e.target === celebration) closeCelebrationOverlay();
  });

  /* ============================================================
     7. COUNTDOWN — "DAYS SINCE I FELL FOR YOU"
  ============================================================ */
  // 🔧 Set this to the real date it all began — easy to customize
  const START_DATE = new Date('2023-02-14T00:00:00');

  const cDays = document.getElementById('cDays');
  const cHours = document.getElementById('cHours');
  const cMins = document.getElementById('cMins');
  const cSecs = document.getElementById('cSecs');

  function pad(num, len = 2) { return String(num).padStart(len, '0'); }

  function updateCounter() {
    const now = new Date();
    let diff = Math.max(0, now - START_DATE);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);
    const mins = Math.floor(diff / (1000 * 60));
    diff -= mins * (1000 * 60);
    const secs = Math.floor(diff / 1000);

    cDays.textContent = pad(days, 4);
    cHours.textContent = pad(hours);
    cMins.textContent = pad(mins);
    cSecs.textContent = pad(secs);
  }

  let counterInterval;
  function startCounter() {
    updateCounter();
    clearInterval(counterInterval);
    counterInterval = setInterval(updateCounter, 1000);
  }

  /* ============================================================
     8. ROTATING LOVE QUOTES
  ============================================================ */
  const quoteText = document.getElementById('quoteText');
  const quoteDots = document.getElementById('quoteDots');

  const loveQuotes = [
    'You are my today and all of my tomorrows.',
    'In you, I have found the love of my life and my closest friend.',
    'Every love story is beautiful, but ours is my favorite.',
    'You are my sun, my moon, and all of my stars.',
    'I love you more than yesterday, but less than tomorrow.',
    'With you, I found the home I never knew I was searching for.'
  ];

  let quoteIndex = 0;
  let quoteInterval;

  function renderQuoteDots() {
    quoteDots.innerHTML = '';
    loveQuotes.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === quoteIndex ? ' active' : '');
      quoteDots.appendChild(dot);
    });
  }

  function showQuote(index) {
    quoteText.style.opacity = '0';
    quoteText.style.transform = 'translateY(10px)';
    setTimeout(() => {
      quoteText.textContent = loveQuotes[index];
      quoteText.style.opacity = '1';
      quoteText.style.transform = 'translateY(0)';
      quoteIndex = index;
      renderQuoteDots();
    }, 400);
  }

  function startQuoteRotation() {
    showQuote(0);
    clearInterval(quoteInterval);
    quoteInterval = setInterval(() => {
      const next = (quoteIndex + 1) % loveQuotes.length;
      showQuote(next);
    }, 4500);
  }

  /* ============================================================
     9. ORIGINAL AMBIENT LOVE MUSIC — synthesized, not a file
        A gentle music-box style melody over a warm sustained pad,
        generated live with the Web Audio API. Nothing to host,
        nothing to license — it's composed entirely in code.
  ============================================================ */
  const musicToggle = document.getElementById('musicToggle');
  const musicIcon = document.getElementById('musicIcon');

  let audioCtx = null;
  let masterGain = null;
  let padOscillators = [];
  let padGain = null;
  let loopTimeoutId = null;
  let isPlaying = false;

  // Note frequencies (Hz) used by the melody + pad
  const NOTE = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00,
    B4: 493.88, C5: 523.25
  };

  // A short, gentle 12-step arpeggio in C major — loops softly forever.
  // Each step: [frequency, duration in seconds]
  const MELODY = [
    [NOTE.E4, 0.55], [NOTE.G4, 0.55], [NOTE.C5, 0.7], [NOTE.B4, 0.55],
    [NOTE.A4, 0.55], [NOTE.G4, 0.55], [NOTE.E4, 0.7], [NOTE.D4, 0.55],
    [NOTE.C4, 0.55], [NOTE.D4, 0.55], [NOTE.E4, 0.55], [NOTE.G4, 0.85]
  ];

  function ensureAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0; // fades in on play
      masterGain.connect(audioCtx.destination);
    }
  }

  // Plays a single soft, bell-like note with a quick attack and gentle decay
  function playNote(freq, startTime, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.22, startTime + 0.03);       // quick attack
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration); // soft decay

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  // Warm, quiet sustained pad underneath the melody (two soft sine tones)
  function startPad() {
    const padFreqs = [NOTE.C3, NOTE.G3];
    padGain = audioCtx.createGain();
    padGain.gain.value = 0.05;
    padGain.connect(masterGain);

    padOscillators = padFreqs.map((freq) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(padGain);
      osc.start();
      return osc;
    });
  }

  function stopPad() {
    padOscillators.forEach((osc) => {
      try { osc.stop(); } catch (err) { /* already stopped */ }
    });
    padOscillators = [];
  }

  // Schedules the melody loop slightly ahead of time and re-schedules itself
  function scheduleLoop() {
    const startTime = audioCtx.currentTime + 0.05;
    let cursor = startTime;
    MELODY.forEach(([freq, duration]) => {
      playNote(freq, cursor, duration);
      cursor += duration;
    });
    const totalDuration = cursor - startTime;
    loopTimeoutId = setTimeout(() => {
      if (isPlaying) scheduleLoop();
    }, totalDuration * 1000);
  }

  function playMusic() {
    ensureAudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 1.2); // soft fade in

    startPad();
    scheduleLoop();

    isPlaying = true;
    musicIcon.textContent = '🔊';
    musicToggle.classList.add('is-playing');
  }

  function pauseMusic() {
    if (!audioCtx) return;
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6); // soft fade out

    clearTimeout(loopTimeoutId);
    stopPad();

    isPlaying = false;
    musicIcon.textContent = '🎵';
    musicToggle.classList.remove('is-playing');
  }

  musicToggle.addEventListener('click', () => {
    if (isPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

});
