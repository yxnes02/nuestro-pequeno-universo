(function () {
  const cfg = window.UNIVERSE_CONFIG;

  /* ---------------- UTILIDADES ---------------- */
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

  /* ---------------- RELLENO DE CONTENIDO ---------------- */
  function hydrateContent() {
    // Escena 1
    $('hero-eyebrow').textContent = cfg.hero.eyebrow;
    $('hero-title').textContent = cfg.hero.title;
    $('hero-lines').innerHTML = cfg.hero.lines.map((line) => `<p>${line}</p>`).join('');

    // Escena 2
    $('relationship-date-label').textContent = cfg.couple.startDateLabel;
    $('story-quote').textContent = cfg.story.quote;
    $('story-timeline').innerHTML = cfg.story.timeline
      .map(
        (item) => `
        <article class="timeline-item reveal">
          <span class="timeline-date">${item.date}</span>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>`
      )
      .join('');

    // Escena 3
    $('featured-memory-text').textContent = cfg.memories.featuredText;
    $('special-place-title').textContent = cfg.memories.specialPlaceTitle;
    $('special-place-text').textContent = cfg.memories.specialPlaceText;
    renderGallery();

    // Escena 4
    renderReasons();

    // Escena 7
    $('nye-subtitle').textContent = cfg.nye.subtitle;
    $('nye-main-message').textContent = cfg.nye.mainMessage;

    // Escena 8
    renderDreams();

    // Escena 9
    $('finale-lines').innerHTML = cfg.finale.lines.map((l) => `<p>${l}</p>`).join('');
    $('finale-signature').textContent = cfg.finale.signature;

    // Música
    $('music-title').textContent = cfg.music.title;
    $('bg-music').src = cfg.music.src;
  }

  function renderGallery() {
    const gallery = $('photo-gallery');
    gallery.innerHTML = '';

    cfg.memories.photos.forEach((photo) => {
      const card = document.createElement('figure');
      card.className = 'photo-card reveal';

      const heart = document.createElement('span');
      heart.className = 'photo-heart';
      heart.textContent = '❤️';

      const frame = document.createElement('div');
      frame.className = 'photo-frame';

      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.alt;
      img.loading = 'lazy';
      img.onerror = function () {
        frame.innerHTML = `
          <div class="photo-placeholder">
            Añade vuestra foto real en:
            <strong>${photo.src}</strong>
          </div>`;
      };

      frame.appendChild(img);

      const caption = document.createElement('figcaption');
      caption.className = 'photo-caption';
      caption.textContent = photo.caption;

      card.append(heart, frame, caption);
      gallery.appendChild(card);
    });
  }

  /* ---------------- ESCENA 4: RAZONES ---------------- */
  function renderReasons() {
    const grid = $('reasons-grid');
    const messageEl = $('reason-message');
    const counterEl = $('reason-counter');
    const opened = new Set();

    const updateCounter = () => {
      counterEl.textContent = `${opened.size} / ${cfg.reasons.length} descubiertas`;
    };
    updateCounter();

    cfg.reasons.forEach((reason, idx) => {
      const btn = document.createElement('button');
      btn.className = 'reason-heart-btn reveal';
      btn.innerHTML = `<span class="heart-glyph">❤️</span><small>Razón #${idx + 1}</small>`;
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.reason-heart-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active', 'opened');
        opened.add(idx);
        updateCounter();
        messageEl.textContent = reason;
        spawnClickHearts(e.clientX, e.clientY, 5);
      });
      grid.appendChild(btn);
    });
  }

  /* ---------------- ESCENA 5: QUIZ ---------------- */
  let quizIndex = 0;
  let quizScore = 0;

  function renderQuizQuestion() {
    const container = $('quiz-container');
    if (quizIndex >= cfg.quiz.length) {
      container.innerHTML = `
        <div style="text-align:center;">
          <h3 style="color:var(--gold);margin-bottom:12px;">¡Juego completado! ❤️✨</h3>
          <p style="font-size:1.15rem;margin-bottom:16px;">
            Has acertado <strong>${quizScore} de ${cfg.quiz.length}</strong>, ${cfg.couple.herNickname}.
          </p>
          <p style="color:var(--pink-pastel);margin-bottom:24px;">
            Pero lo mejor de todo es que nuestra historia acaba de empezar y nos quedan mil recuerdos más por vivir juntos.
          </p>
          <button id="quiz-restart-btn" class="btn-primary">Jugar otra vez ❤️</button>
        </div>`;
      launchFireworksBurst(5);
      launchHeartRain(28);
      $('quiz-restart-btn').addEventListener('click', () => {
        quizIndex = 0;
        quizScore = 0;
        location.hash = '#escena-5';
        resetQuizMarkup();
      });
      return;
    }

    const q = cfg.quiz[quizIndex];
    $('quiz-step-label').textContent = `Pregunta ${quizIndex + 1} de ${cfg.quiz.length}`;
    $('quiz-progress-fill').style.width = `${(quizIndex / cfg.quiz.length) * 100}%`;
    $('quiz-question').textContent = q.question;
    $('quiz-feedback').textContent = '';
    $('quiz-next-btn').classList.add('hidden');

    const optionsWrap = $('quiz-options');
    optionsWrap.innerHTML = '';

    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt;
      btn.addEventListener('click', (e) => {
        const all = optionsWrap.querySelectorAll('.quiz-option');
        all.forEach((b) => (b.disabled = true));
        if (i === q.correctIndex) {
          btn.classList.add('correct');
          quizScore++;
          $('quiz-feedback').textContent = q.feedbackCorrect;
          spawnClickHearts(e.clientX, e.clientY, 6);
        } else {
          btn.classList.add('wrong');
          all[q.correctIndex].classList.add('correct');
          $('quiz-feedback').textContent = q.feedbackWrong;
        }
        $('quiz-next-btn').classList.remove('hidden');
      });
      optionsWrap.appendChild(btn);
    });
  }

  function resetQuizMarkup() {
    $('quiz-container').innerHTML = `
      <div class="quiz-progress">
        <span id="quiz-step-label">Pregunta 1</span>
        <div class="progress-bar"><div id="quiz-progress-fill"></div></div>
      </div>
      <h3 id="quiz-question"></h3>
      <div class="quiz-options" id="quiz-options"></div>
      <p class="quiz-feedback" id="quiz-feedback"></p>
      <button id="quiz-next-btn" class="btn-secondary hidden">Siguiente pregunta →</button>`;
    $('quiz-next-btn').addEventListener('click', () => {
      quizIndex++;
      renderQuizQuestion();
    });
    renderQuizQuestion();
  }

  /* ---------------- ESCENA 6: CARTA ---------------- */
  let typingTimer = null;
  let letterOpened = false;

  function setupLetter() {
    const envelope = $('letter-envelope');
    const paper = $('letter-paper');
    const body = $('letter-typed-text');
    const skipBtn = $('letter-skip-btn');

    envelope.addEventListener('click', () => {
      if (letterOpened) return;
      letterOpened = true;
      envelope.classList.add('opened');
      setTimeout(() => {
        paper.classList.remove('hidden');
        typeLetter(cfg.letter, body, skipBtn);
      }, 450);
    });

    skipBtn.addEventListener('click', () => {
      if (typingTimer) clearInterval(typingTimer);
      body.textContent = cfg.letter;
      skipBtn.classList.add('hidden');
    });
  }

  function typeLetter(text, targetEl, skipBtn) {
    let i = 0;
    targetEl.textContent = '';
    typingTimer = setInterval(() => {
      targetEl.textContent += text.charAt(i);
      i++;
      if (i >= text.length) {
        clearInterval(typingTimer);
        skipBtn.classList.add('hidden');
      }
    }, 24);
  }

  /* ---------------- ESCENA 8: SUEÑOS (SVG) ---------------- */
  const DREAM_SVGS = {
    home: `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><path d="M10 30L32 12L54 30V54H38V40H26V54H10V30Z" stroke="#f6d365" stroke-width="2.5" fill="rgba(255,77,148,0.22)"/><path d="M32 28C32 28 25 23.5 25 19.5C25 17.5 26.6 16 28.5 16C29.9 16 31.2 16.8 32 18C32.8 16.8 34.1 16 35.5 16C37.4 16 39 17.5 39 19.5C39 23.5 32 28 32 28Z" fill="#ff4d94"/></svg>`,
    travel: `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="20" stroke="#f6d365" stroke-width="2.5" fill="rgba(183,148,244,0.18)"/><path d="M12 32H52M32 12C38 18 38 46 32 52C26 46 26 18 32 12Z" stroke="#ffb6d9" stroke-width="2"/><path d="M44 16L50 12L47 19" stroke="#f6d365" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    together: `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><path d="M32 52C32 52 12 39 12 24C12 17.5 17 13 22.8 13C26.8 13 30.2 15.2 32 18.5C33.8 15.2 37.2 13 41.2 13C47 13 52 17.5 52 24C52 39 32 52 32 52Z" stroke="#f6d365" stroke-width="2.5" fill="rgba(255,77,148,0.28)"/><circle cx="32" cy="29" r="4" fill="#fff"/></svg>`
  };

  function renderDreams() {
    $('dreams-grid').innerHTML = cfg.dreams
      .map(
        (d) => `
        <article class="dream-card glass-card reveal">
          <div class="dream-art" aria-hidden="true">${DREAM_SVGS[d.id] || DREAM_SVGS.together}</div>
          <h3>${d.title}</h3>
          <p>${d.text}</p>
        </article>`
      )
      .join('');
  }

  /* ---------------- CONTADORES EN TIEMPO REAL ---------------- */
  let newYearCelebrated = false;

  function updateClocks() {
    const now = new Date();

    // Tiempo juntos desde el 18 de octubre de 2026
    const start = new Date(cfg.couple.startDateISO);
    const diffTogether = Math.max(0, now - start);
    const days = Math.floor(diffTogether / 86400000);
    const hours = Math.floor((diffTogether % 86400000) / 3600000);
    const minutes = Math.floor((diffTogether % 3600000) / 60000);
    const seconds = Math.floor((diffTogether % 60000) / 1000);

    $('together-days').textContent = days;
    $('together-hours').textContent = pad(hours);
    $('together-minutes').textContent = pad(minutes);
    $('together-seconds').textContent = pad(seconds);

    // Reloj digital hora local
    $('digital-clock').textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    // Cuenta atrás 2027 (hora local)
    const target = new Date(cfg.couple.newYearTargetISO);
    const remaining = target - now;

    if (remaining <= 0) {
      $('nye-countdown-block').classList.add('hidden');
      $('nye-celebration-block').classList.remove('hidden');
      if (!newYearCelebrated) {
        newYearCelebrated = true;
        launchFireworksBurst(7);
      }
    } else {
      $('nye-countdown-block').classList.remove('hidden');
      $('nye-celebration-block').classList.add('hidden');
      $('cd-days').textContent = pad(remaining / 86400000);
      $('cd-hours').textContent = pad((remaining % 86400000) / 3600000);
      $('cd-minutes').textContent = pad((remaining % 3600000) / 60000);
      $('cd-seconds').textContent = pad((remaining % 60000) / 1000);
    }
  }

  /* ---------------- MÚSICA ---------------- */
  function setupMusic() {
    const audio = $('bg-music');
    const toggleBtn = $('music-toggle');
    const icon = $('music-icon');
    const bars = $('music-bars');
    const volume = $('music-volume');

    audio.volume = Number(volume.value);

    const syncUI = () => {
      const playing = !audio.paused;
      icon.textContent = playing ? '❚❚' : '▶';
      bars.classList.toggle('playing', playing);
    };

    toggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(syncUI).catch(() => {});
      } else {
        audio.pause();
        syncUI();
      }
    });

    volume.addEventListener('input', () => {
      audio.volume = Number(volume.value);
    });

    audio.addEventListener('play', syncUI);
    audio.addEventListener('pause', syncUI);
  }

  /* ---------------- APERTURA DE LA SORPRESA Y NAVEGACIÓN ---------------- */
  function setupOpening() {
    const btn = $('open-surprise-btn');
    const main = $('experience-main');
    const nav = $('scene-nav');
    const audio = $('bg-music');

    btn.addEventListener('click', (e) => {
      spawnClickHearts(e.clientX, e.clientY, 10);
      main.classList.remove('experience-locked');
      nav.classList.remove('hidden');
      audio.play().catch(() => {});
      $('escena-2').scrollIntoView({ behavior: 'smooth' });
      observeReveals();
    });

    $('nav-toggle').addEventListener('click', () => {
      nav.classList.toggle('open');
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  /* ---------------- ANIMACIONES: ESTRELLAS, CORAZONES Y FUEGOS ---------------- */
  function initStarfield() {
    const canvas = $('starfield-canvas');
    const ctx = canvas.getContext('2d');
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 130 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.7 + 0.4,
        alpha: Math.random(),
        speed: Math.random() * 0.015 + 0.004
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((s) => {
        s.alpha += s.speed;
        const a = 0.25 + 0.75 * Math.abs(Math.sin(s.alpha));
        ctx.fillStyle = `rgba(255, 240, 250, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
  }

  function startFloatingHearts() {
    const layer = $('floating-hearts-layer');
    const symbols = ['❤️', '💖', '💜', '✨', '💗'];

    setInterval(() => {
      if (document.hidden) return;
      const el = document.createElement('span');
      el.className = 'floating-heart';
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.left = `${Math.random() * 100}%`;
      el.style.fontSize = `${12 + Math.random() * 18}px`;
      el.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
      const duration = 8 + Math.random() * 8;
      el.style.animationDuration = `${duration}s`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), duration * 1000);
    }, 650);
  }

  function spawnClickHearts(x, y, count = 4) {
    const icons = ['❤️', '💖', '✨', '💜'];
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'click-heart';
      h.textContent = icons[Math.floor(Math.random() * icons.length)];
      h.style.left = `${x}px`;
      h.style.top = `${y}px`;
      h.style.setProperty('--dx', `${(Math.random() - 0.5) * 90}px`);
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1000);
    }
  }

  function launchHeartRain(count = 45) {
    const layer = $('floating-hearts-layer');
    const icons = ['❤️', '💖', '💗', '💜', '✨'];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const el = document.createElement('span');
        el.className = 'floating-heart';
        el.textContent = icons[Math.floor(Math.random() * icons.length)];
        el.style.left = `${Math.random() * 100}%`;
        el.style.fontSize = `${16 + Math.random() * 24}px`;
        el.style.setProperty('--drift', `${(Math.random() - 0.5) * 140}px`);
        const duration = 4 + Math.random() * 4;
        el.style.animationDuration = `${duration}s`;
        layer.appendChild(el);
        setTimeout(() => el.remove(), duration * 1000);
      }, i * 55);
    }
  }

  // Fuegos artificiales y confeti en canvas
  const particles = [];
  let fwCanvas, fwCtx;

  function initCelebrationCanvas() {
    fwCanvas = $('celebration-canvas');
    fwCtx = fwCanvas.getContext('2d');
    const resize = () => {
      fwCanvas.width = window.innerWidth;
      fwCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    function loop() {
      fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.014;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        fwCtx.globalAlpha = p.alpha;
        fwCtx.fillStyle = p.color;
        fwCtx.beginPath();
        fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fwCtx.fill();
      }
      fwCtx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    loop();
  }

  function launchFireworksBurst(bursts = 4) {
    const colors = ['#ff4d94', '#ffb6d9', '#f6d365', '#e0c8ff', '#ffffff'];
    for (let b = 0; b < bursts; b++) {
      setTimeout(() => {
        const cx = fwCanvas.width * (0.18 + Math.random() * 0.64);
        const cy = fwCanvas.height * (0.18 + Math.random() * 0.42);
        for (let i = 0; i < 42; i++) {
          const angle = (Math.PI * 2 * i) / 42;
          const speed = 1.5 + Math.random() * 4;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2 + Math.random() * 2.5,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1
          });
        }
      }, b * 320);
    }
  }

  function observeReveals() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  /* ---------------- INICIO ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    hydrateContent();
    setupMusic();
    setupOpening();
    setupLetter();
    $('quiz-next-btn').addEventListener('click', () => {
      quizIndex++;
      renderQuizQuestion();
    });
    renderQuizQuestion();

    $('launch-fireworks-btn').addEventListener('click', () => {
      launchFireworksBurst(6);
      launchHeartRain(20);
    });

    $('heart-rain-btn').addEventListener('click', () => {
      launchHeartRain(55);
      launchFireworksBurst(4);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input')) return;
      spawnClickHearts(e.clientX, e.clientY, 3);
    });

    initStarfield();
    initCelebrationCanvas();
    startFloatingHearts();
    observeReveals();
    updateClocks();
    setInterval(updateClocks, 1000);
  });
})();
