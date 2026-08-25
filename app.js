/* ============================================================
   🗡️ HYRULE ADVENTURE // CLEAN CLIENT SCRIPT (NO LIKE, CLEAN ICONS)
   SMP Negeri 11 Samarinda • Virtual Lab Pemrograman Game
   ============================================================ */

(() => {
  'use strict';

  // Clean Class Labels (No Emojis)
  const CLASS_LABELS = {
    'all': 'Semua Kelas',
    '9A': 'Kelas 9A',
    '9B': 'Kelas 9B',
    '9C': 'Kelas 9C',
    '9D': 'Kelas 9D',
    '9E': 'Kelas 9E',
    '9F': 'Kelas 9F',
    '9G': 'Kelas 9G',
    '9H': 'Kelas 9H',
    '9I': 'Kelas 9I'
  };

  const CLASSES = ['9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H', '9I'];

  // Clean Valid Data
  const ITEMS = (window.PROJECTS_DATA || [])
    .filter((p) => p && p.platform !== 'canva')
    .map((p, i) => ({
      ...p,
      no: String(i + 1).padStart(2, '0'),
      searchHaystack: [
        p.kelas,
        p.kelompok,
        p.ketua,
        (p.anggota || []).join(' '),
        p.deskripsi,
        p.platform
      ].join(' ').toLowerCase()
    }));

  const BY_ID = new Map(ITEMS.map((p) => [p.id, p]));

  // DOM Elements
  const $ = (id) => document.getElementById(id);
  const viewCatalog = $('view-catalog');
  const viewGame = $('view-game');
  const grid = $('grid');
  const emptyBox = $('empty');
  const resultLine = $('result-line');
  const searchInput = $('q');
  const clearBtn = $('btn-clear');
  const sortSelect = $('sort');
  const classSelect = $('class-select');
  const stage = $('stage');
  const engineSwitch = $('engine-switch');
  const btnReload = $('btn-reload');
  const btnFullscreen = $('btn-fullscreen');
  const btnPrev = $('btn-prev');
  const btnNext = $('btn-next');
  const soundBtn = $('btn-sound');
  const soundIcon = $('sound-icon');

  // State
  let filterClass = 'all';
  let query = '';
  let sortMode = 'default';
  let engine = localStorage.getItem('vl.engine') || 'turbowarp';
  let visibleIds = [];
  let currentProject = null;
  const cardElements = new Map();

  // Audio Helper
  const audio = () => window.retroAudio || { play() {}, toggle() { return true; } };

  /* ============================================================
     ETHEREAL FLOATING SKY MOTES & LUMINOUS ORB ENGINE
     ============================================================ */
  const zCanvas = $('zelda-canvas');
  const zCtx = zCanvas ? zCanvas.getContext('2d') : null;
  let motes = [];
  const MOTE_COUNT = window.innerWidth < 768 ? 40 : 80;
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, targetX: window.innerWidth / 2, targetY: window.innerHeight / 2 };

  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  }, { passive: true });

  // Multi-color Click Ripple Orbs
  const vibrantColors = [
    { r: 251, g: 191, b: 36 },  // Gold
    { r: 6, g: 182, b: 212 },   // Electric Cyan
    { r: 16, g: 185, b: 129 },  // Emerald Green
    { r: 249, g: 115, b: 22 },  // Sunset Orange
    { r: 168, g: 85, b: 247 },  // Violet Purple
    { r: 244, g: 63, b: 94 },   // Rose Red
    { r: 99, g: 102, b: 241 },  // Indigo
    { r: 236, g: 72, b: 153 }   // Fuchsia Pink
  ];

  window.addEventListener('click', (e) => {
    if (!zCtx || !zCanvas) return;
    for (let i = 0; i < 9; i++) {
      const angle = (Math.PI * 2 * i) / 9 + (Math.random() - 0.5);
      const speed = Math.random() * 2.8 + 1.2;
      const pickColor = vibrantColors[Math.floor(Math.random() * vibrantColors.length)];
      motes.push({
        x: e.clientX,
        y: e.clientY,
        z: Math.random() * 1.5 + 0.8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        baseRadius: Math.random() * 3.5 + 2,
        radius: Math.random() * 3.5 + 2,
        alpha: 0.85,
        fadeSpeed: Math.random() * 0.02 + 0.012,
        isSpark: true,
        col: pickColor
      });
    }
  });

  function initZeldaCanvas() {
    if (!zCanvas || !zCtx) return;
    zCanvas.width = window.innerWidth;
    zCanvas.height = window.innerHeight;
    motes = [];

    for (let i = 0; i < MOTE_COUNT; i++) {
      const col = vibrantColors[Math.floor(Math.random() * vibrantColors.length)];
      const z = Math.random() * 1.8 + 0.6;
      motes.push({
        x: Math.random() * zCanvas.width,
        y: Math.random() * zCanvas.height,
        z: z,
        vx: (Math.random() - 0.5) * (0.35 / z),
        vy: (-Math.random() * 0.45 - 0.15) / z,
        baseRadius: (Math.random() * 2.8 + 1.3) * z,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.025 + 0.01,
        col: col,
        alpha: Math.random() * 0.4 + 0.22
      });
    }
  }

  window.addEventListener('resize', initZeldaCanvas);

  function renderZeldaCanvas() {
    if (!zCtx || !zCanvas) return;
    zCtx.clearRect(0, 0, zCanvas.width, zCanvas.height);

    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    const parallaxX = (mouse.x - zCanvas.width / 2) * 0.015;
    const parallaxY = (mouse.y - zCanvas.height / 2) * 0.015;

    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i];

      if (m.isSpark) {
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= m.fadeSpeed;

        if (m.alpha <= 0) {
          motes.splice(i, 1);
          continue;
        }

        zCtx.save();
        const grad = zCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 2.5);
        grad.addColorStop(0, `rgba(${m.col.r}, ${m.col.g}, ${m.col.b}, ${m.alpha})`);
        grad.addColorStop(1, `rgba(${m.col.r}, ${m.col.g}, ${m.col.b}, 0)`);
        zCtx.fillStyle = grad;
        zCtx.beginPath();
        zCtx.arc(m.x, m.y, m.radius * 2.5, 0, Math.PI * 2);
        zCtx.fill();
        zCtx.restore();
        continue;
      }

      m.x += m.vx;
      m.y += m.vy;
      m.pulse += m.pulseSpeed;

      const drawX = m.x + parallaxX * m.z;
      const drawY = m.y + parallaxY * m.z;
      const currentRadius = Math.max(0.8, m.baseRadius + Math.sin(m.pulse) * (m.baseRadius * 0.3));

      // Wrap boundaries
      if (m.y < -25) {
        m.y = zCanvas.height + 20;
        m.x = Math.random() * zCanvas.width;
      }
      if (m.x < -25) m.x = zCanvas.width + 20;
      if (m.x > zCanvas.width + 25) m.x = -20;

      const alpha = m.alpha * (0.85 + Math.sin(m.pulse) * 0.25);

      zCtx.save();
      const grad = zCtx.createRadialGradient(drawX, drawY, 0, drawX, drawY, currentRadius * 2.8);
      grad.addColorStop(0, `rgba(${m.col.r}, ${m.col.g}, ${m.col.b}, ${alpha * 0.9})`);
      grad.addColorStop(0.5, `rgba(${m.col.r}, ${m.col.g}, ${m.col.b}, ${alpha * 0.3})`);
      grad.addColorStop(1, `rgba(${m.col.r}, ${m.col.g}, ${m.col.b}, 0)`);

      zCtx.fillStyle = grad;
      zCtx.beginPath();
      zCtx.arc(drawX, drawY, currentRadius * 2.8, 0, Math.PI * 2);
      zCtx.fill();

      // Soft center core
      zCtx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.65})`;
      zCtx.beginPath();
      zCtx.arc(drawX, drawY, currentRadius * 0.5, 0, Math.PI * 2);
      zCtx.fill();
      zCtx.restore();
    }

    requestAnimationFrame(renderZeldaCanvas);
  }
  initZeldaCanvas();
  requestAnimationFrame(renderZeldaCanvas);

  /* ============================================================
     CONFETTI ENGINE
     ============================================================ */
  const cCanvas = $('confetti-canvas');
  const cCtx = cCanvas ? cCanvas.getContext('2d') : null;
  let confettiParticles = [];

  function resizeConfetti() {
    if (!cCanvas) return;
    cCanvas.width = window.innerWidth;
    cCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function triggerConfetti(originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
    if (!cCtx) return;
    const colors = ['#0284c7', '#fbbf24', '#10b981', '#f59e0b', '#8b5cf6', '#e11d48'];
    for (let i = 0; i < 35; i++) {
      confettiParticles.push({
        x: originX,
        y: originY,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.7) * 12,
        size: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 8,
        alpha: 1
      });
    }
  }

  function renderConfetti() {
    if (!cCtx || !cCanvas) return;
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
    confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.rotation += p.vr;
      p.alpha -= 0.016;

      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.alpha);
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rotation * Math.PI) / 180);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      cCtx.restore();
    });

    confettiParticles = confettiParticles.filter((p) => p.alpha > 0);
    requestAnimationFrame(renderConfetti);
  }
  requestAnimationFrame(renderConfetti);

  /* ============================================================
     BUILD CLASS FILTERS (DROPDOWN SELECT)
     ============================================================ */
  function buildFilters() {
    if (!classSelect) return;
    classSelect.innerHTML = '';
    const counts = new Map([['all', ITEMS.length]]);
    CLASSES.forEach((c) => counts.set(c, ITEMS.filter((p) => p.kelas === c).length));

    for (const [key, n] of counts) {
      if (key !== 'all' && n === 0) continue;
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = CLASS_LABELS[key] || key;
      opt.selected = (key === filterClass);
      classSelect.appendChild(opt);
    }

    classSelect.addEventListener('change', () => {
      filterClass = classSelect.value;
      audio().play('click');
      applyFilterAndSort();
    });
  }

  /* ============================================================
     BUILD GAME CARDS (CLEAN, NO LIKE BUTTON, CLEAN ROSTER)
     ============================================================ */
  function buildCards() {
    grid.innerHTML = '';
    const frag = document.createDocumentFragment();

    ITEMS.forEach((p) => {
      const card = document.createElement('div');
      card.className = `game-card card-cls-${p.kelas}`;
      card.id = `card-${p.id}`;

      let teamHtml = '';
      if (p.anggota && p.anggota.length > 0) {
        teamHtml = `
          <div class="roster-row" style="margin-top: 6px; align-items: flex-start;">
            <span class="role-pill team">Anggota</span>
            <div class="team-tags-wrap">
              ${p.anggota.map((m) => `<span class="team-tag-pill">${escapeHtml(m)}</span>`).join('')}
            </div>
          </div>
        `;
      }

      card.innerHTML = `
        <div>
          <div class="card-topbar">
            <span class="class-badge c-${p.kelas}">Kelas ${p.kelas}</span>
          </div>

          <h3 class="card-title">${escapeHtml(p.kelompok)}</h3>

          <div class="card-roster">
            <div class="roster-row">
              <span class="role-pill lead">Ketua</span>
              <span class="lead-name">${escapeHtml(p.ketua)}</span>
            </div>
            ${teamHtml}
          </div>

          <div class="card-desc">
            ${escapeHtml(p.deskripsi || 'Game pemrograman visual block coding buatan siswa.')}
          </div>
        </div>

        <div>
          <a href="#game-${p.id}" class="btn-play-game btn-cls-${p.kelas}">
            Mainkan Game
          </a>
        </div>
      `;

      cardElements.set(p.id, card);
      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  /* ============================================================
     FILTER & SORT (DOM TOGGLE)
     ============================================================ */
  function applyFilterAndSort() {
    const q = query.trim().toLowerCase();
    const cls = filterClass;
    const matched = [];

    for (const p of ITEMS) {
      const matchCls = (cls === 'all' || p.kelas === cls);
      const matchQ = (!q || p.searchHaystack.includes(q));
      const isVisible = matchCls && matchQ;

      const node = cardElements.get(p.id);
      if (node) {
        node.style.display = isVisible ? 'flex' : 'none';
      }
      if (isVisible) matched.push(p);
    }

    if (sortMode === 'kelas') {
      matched.sort((a, b) => a.kelas.localeCompare(b.kelas) || a.id - b.id);
    } else if (sortMode === 'kelompok') {
      matched.sort((a, b) => a.kelompok.localeCompare(b.kelompok));
    }

    matched.forEach((p, idx) => {
      const node = cardElements.get(p.id);
      if (node) node.style.order = String(idx);
    });

    visibleIds = matched.map((p) => p.id);

    if (resultLine) {
      resultLine.textContent = (cls === 'all') ? '' : `Karya Siswa Kelas ${cls}`;
    }
  }

  /* ============================================================
     ROUTING & THEATER NAVIGATION
     ============================================================ */
  function handleRoute() {
    const hash = window.location.hash;
    const match = /^#game-(\d+)$/.exec(hash);
    const p = match ? BY_ID.get(Number(match[1])) : null;

    if (p) {
      openGameTheater(p);
    } else {
      openCatalogView();
    }
  }

  function openCatalogView() {
    stage.innerHTML = ''; // Stop audio from iframe
    currentProject = null;
    audio().setInGame?.(false); // Resume BGM in catalog
    viewGame.classList.remove('is-active');
    viewCatalog.classList.add('is-active');
    document.title = 'ARENA GAME SMPN 11 SAMARINDA';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openGameTheater(p) {
    currentProject = p;
    audio().setInGame?.(true); // Pause BGM when playing game
    document.title = `${p.kelompok} (Kelas ${p.kelas}) // Arena Game`;

    // Title
    $('game-title').innerHTML = `
      <span class="class-badge c-${p.kelas}" style="font-size: 0.78rem; margin-right: 6px;">Kelas ${p.kelas}</span>
      <span>${escapeHtml(p.kelompok)}</span>
    `;

    // Render Stage
    renderStageContent(p);

    // Render Roster & Info
    renderRoster(p);
    renderAbout(p);

    // Update Step buttons
    updateStepButtons();

    // Default to 'play' tab
    switchTheaterTab('play');

    viewCatalog.classList.remove('is-active');
    viewGame.classList.add('is-active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  let countdownTimer = null;

  function renderStageContent(p) {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }

    stage.innerHTML = '';
    const engineBar = $('engine-bar-wrapper');

    if (p.html_file || p.scratch_id) {
      if (engineBar) engineBar.style.display = 'flex';
      if (p.html_file) {
        renderPackagedEngine(p);
      } else {
        renderEngines(p);
      }

      // Show Tap-to-Start Overlay with 5-second countdown
      const overlay = document.createElement('div');
      overlay.className = 'game-start-overlay';
      overlay.id = 'game-start-overlay';
      overlay.innerHTML = `
        <div class="start-overlay-card">
          <div class="start-class-tag c-${p.kelas}">Kelas ${p.kelas}</div>
          <h2 class="start-game-title">${escapeHtml(p.kelompok)}</h2>
          <p class="start-author-sub">Karya: <strong>${escapeHtml(p.ketua)}</strong></p>
          <p class="start-hint-text">Siapkan jarimu! Game akan dimulai setelah hitungan mundur 5 detik.</p>

          <div class="start-btn-wrap" id="start-btn-wrap">
            <button type="button" class="btn-tap-to-play" id="btn-tap-to-play">
              <i class="fa-solid fa-play"></i>
              <span>KETUK UNTUK MEMULAI</span>
            </button>
          </div>

          <div class="countdown-zone" id="countdown-zone" style="display: none;">
            <div class="countdown-circle">
              <span class="countdown-num" id="countdown-num">5</span>
            </div>
            <div class="countdown-status" id="countdown-status">Bersiap-siap...</div>
            <button type="button" class="btn-skip-cd" id="btn-skip-cd">Lewati (Mulai Sekarang)</button>
          </div>
        </div>
      `;

      stage.appendChild(overlay);

      // Start Countdown Handler
      let isCounting = false;
      const startBtn = overlay.querySelector('#btn-tap-to-play');
      const startBtnWrap = overlay.querySelector('#start-btn-wrap');
      const cdZone = overlay.querySelector('#countdown-zone');
      const cdNum = overlay.querySelector('#countdown-num');
      const cdStatus = overlay.querySelector('#countdown-status');
      const skipBtn = overlay.querySelector('#btn-skip-cd');

      const launchGameNow = () => {
        if (countdownTimer) {
          clearInterval(countdownTimer);
          countdownTimer = null;
        }
        audio().play('go');
        triggerConfetti(window.innerWidth / 2, window.innerHeight / 3);

        overlay.style.transition = 'opacity 0.25s ease';
        overlay.style.opacity = '0';
        setTimeout(() => {
          overlay.remove();
        }, 250);

        // Mount actual game iframe
        const src = p.html_file || (engine === 'turbowarp'
          ? `https://turbowarp.org/${p.scratch_id}/embed?autoplay=1`
          : `https://scratch.mit.edu/projects/${p.scratch_id}/embed`);

        const iframe = document.createElement('iframe');
        iframe.src = src;
        iframe.title = `Game ${p.kelompok}`;
        iframe.allow = 'autoplay; fullscreen; gamepad';
        iframe.allowFullscreen = true;
        iframe.onload = () => {
          try {
            iframe.contentWindow?.focus();
            const cvs = iframe.contentDocument?.querySelector('canvas');
            if (cvs) {
              cvs.tabIndex = 0;
              cvs.focus();
            }
          } catch (e) {}
        };
        stage.appendChild(iframe);
        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
          } catch (e) {}
        }, 100);
      };

      const beginCountdown = () => {
        if (isCounting) return;
        isCounting = true;
        startBtnWrap.style.display = 'none';
        cdZone.style.display = 'flex';

        let count = 5;
        audio().play('beep');
        cdNum.textContent = count;
        cdStatus.textContent = 'Bersiap-siap...';

        const statusMessages = {
          5: 'Bersiap-siap...',
          4: 'Pegang tombol kontrol...',
          3: 'Fokus ke layar...',
          2: 'Hampir mulai...',
          1: 'Siap-siap!',
          0: 'MULAI! 🚀'
        };

        countdownTimer = setInterval(() => {
          count--;
          if (count > 0) {
            audio().play('beep');
            cdNum.textContent = count;
            cdStatus.textContent = statusMessages[count] || 'Bersiap...';
            cdNum.classList.remove('pulse-num');
            void cdNum.offsetWidth; // trigger reflow
            cdNum.classList.add('pulse-num');
          } else {
            clearInterval(countdownTimer);
            countdownTimer = null;
            cdNum.textContent = 'GO!';
            cdStatus.textContent = 'MULAI! 🚀';
            setTimeout(launchGameNow, 350);
          }
        }, 1000);
      };

      startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        beginCountdown();
      });

      overlay.addEventListener('click', () => {
        if (!isCounting) beginCountdown();
      });

      skipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        launchGameNow();
      });

    } else {
      if (engineBar) engineBar.style.display = 'none';
      stage.innerHTML = `
        <div class="offsite-box">
          <h3 style="margin-bottom: 6px;">${escapeHtml(p.kelompok)}</h3>
          <p>Game visual block karya Kelas ${p.kelas} siap dimainkan di Scratch Editor Online!</p>
          <a href="https://scratch.mit.edu/projects/editor/" target="_blank" class="btn-launch-editor">
            Buka di Scratch Editor
          </a>
          <p style="margin-top: 12px; font-size: 0.78rem; color: #94a3b8; font-family: var(--font-mono);">
            Petunjuk: Pilih menu <strong>File > Load from your computer</strong> di Scratch Editor untuk langsung memainkan game ini.
          </p>
        </div>
      `;
    }
  }

  function renderPackagedEngine(p) {
    engineSwitch.innerHTML = '';
    const span = document.createElement('span');
    span.className = 'engine-btn active';
    span.textContent = '⚡ TurboWarp HTML5 (60 FPS)';
    engineSwitch.appendChild(span);
  }

  function renderEngines(p) {
    engineSwitch.innerHTML = '';
    const engines = [
      ['turbowarp', 'TurboWarp (60 FPS)'],
      ['scratch', 'Scratch Official']
    ];

    engines.forEach(([key, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `engine-btn ${engine === key ? 'active' : ''}`;
      btn.textContent = label;
      btn.addEventListener('click', () => {
        engine = key;
        localStorage.setItem('vl.engine', engine);
        engineSwitch.querySelectorAll('.engine-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        audio().play('click');
        renderStageContent(p);
      });
      engineSwitch.appendChild(btn);
    });
  }

  function renderRoster(p) {
    const box = $('game-team');
    const membersHtml = (p.anggota && p.anggota.length > 0)
      ? p.anggota.map((name, idx) => `
          <div class="roster-list-item">
            <span class="role-pill team">Anggota ${idx + 1}</span>
            <strong class="roster-item-name">${escapeHtml(name)}</strong>
          </div>
        `).join('')
      : '<p style="font-size: 0.84rem; color: #94a3b8; margin-top: 4px;">Tidak ada anggota tambahan.</p>';

    box.innerHTML = `
      <div class="roster-list-item leader-row">
        <span class="role-pill lead">Ketua Tim</span>
        <strong class="roster-item-name">${escapeHtml(p.ketua)}</strong>
      </div>
      ${membersHtml}
    `;
  }

  function renderAbout(p) {
    $('game-desc').innerHTML = escapeHtml(p.deskripsi || 'Tim ini belum menuliskan aturan bermain secara rinci.');
  }

  // Switch Theater Tabs
  window.switchTheaterTab = (tab) => {
    audio().play('click');
    const btnPlay = $('tab-btn-play');
    const btnInfo = $('tab-btn-info');
    const panelPlay = $('panel-play');
    const panelInfo = $('panel-info');

    if (tab === 'play') {
      btnPlay.classList.add('active');
      btnInfo.classList.remove('active');
      panelPlay.classList.add('active');
      panelInfo.classList.remove('active');
    } else {
      btnInfo.classList.add('active');
      btnPlay.classList.remove('active');
      panelInfo.classList.add('active');
      panelPlay.classList.remove('active');
    }
  };

  function updateStepButtons() {
    const list = visibleIds.length ? visibleIds : ITEMS.map((p) => p.id);
    const i = list.indexOf(currentProject ? currentProject.id : -1);
    btnPrev.disabled = (i <= 0);
    btnNext.disabled = (i < 0 || i >= list.length - 1);
  }

  function step(delta) {
    const list = visibleIds.length ? visibleIds : ITEMS.map((p) => p.id);
    const i = list.indexOf(currentProject ? currentProject.id : -1);
    const nextId = list[i + delta];
    if (nextId == null) return;
    audio().play('click');
    window.location.hash = `#game-${nextId}`;
  }

  /* ============================================================
     EVENT LISTENERS
     ============================================================ */
  function initEvents() {
    if (searchInput) {
      let timer = 0;
      searchInput.addEventListener('input', () => {
        if (clearBtn) clearBtn.hidden = (searchInput.value === '');
        clearTimeout(timer);
        timer = setTimeout(() => {
          query = searchInput.value;
          applyFilterAndSort();
        }, 100);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        clearBtn.hidden = true;
        query = '';
        applyFilterAndSort();
        if (searchInput) searchInput.focus();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        sortMode = sortSelect.value;
        audio().play('click');
        applyFilterAndSort();
      });
    }

    const resetBtn = $('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
        query = '';
        filterClass = 'all';
        classFilter.querySelectorAll('.chip-btn').forEach((c) => c.classList.toggle('active', c.dataset.class === 'all'));
        applyFilterAndSort();
      });
    }

    $('btn-random').addEventListener('click', () => {
      const pool = visibleIds.length ? visibleIds : ITEMS.map((p) => p.id);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      audio().play('roll');
      triggerConfetti(window.innerWidth / 2, window.innerHeight / 3);
      window.location.hash = `#game-${pick}`;
    });

    document.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-nav="catalog"]');
      if (nav) {
        e.preventDefault();
        audio().play('back');
        window.location.hash = '';
      }
    });

    btnReload.addEventListener('click', () => {
      audio().play('click');
      if (currentProject) renderStageContent(currentProject);
    });

    btnFullscreen.addEventListener('click', () => {
      audio().play('click');
      if (!document.fullscreenElement) {
        theater.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    // Global Physical Keyboard Bridge to Game Iframe
    window.addEventListener('keydown', (e) => {
      if (!currentProject || !viewGame || !viewGame.classList.contains('is-active')) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      const iframe = stage.querySelector('iframe');
      if (!iframe || !iframe.contentWindow) return;

      // Prevent Space & Arrow keys from scrolling the webpage while playing in theater
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) || e.key === ' ') {
        e.preventDefault();
      }

      // Map equivalent keys (WASD <-> Arrows, Space <-> Up Arrow)
      const keyMap = {
        'KeyW': [{ key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }, { key: 'w', code: 'KeyW', keyCode: 87 }],
        'KeyS': [{ key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 }, { key: 's', code: 'KeyS', keyCode: 83 }],
        'KeyA': [{ key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 }, { key: 'a', code: 'KeyA', keyCode: 65 }],
        'KeyD': [{ key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 }, { key: 'd', code: 'KeyD', keyCode: 68 }],
        'Space': [{ key: ' ', code: 'Space', keyCode: 32 }, { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }]
      };

      const keysToSend = keyMap[e.code] || [{ key: e.key, code: e.code, keyCode: e.keyCode || e.which }];

      try {
        const cw = iframe.contentWindow;
        const cd = iframe.contentDocument;
        keysToSend.forEach(kDef => {
          const evInit = {
            key: kDef.key,
            code: kDef.code,
            keyCode: kDef.keyCode,
            which: kDef.keyCode,
            bubbles: true,
            cancelable: true,
            view: cw
          };
          const ifEv = new cw.KeyboardEvent('keydown', evInit);
          cd.dispatchEvent(ifEv);
          cw.dispatchEvent(ifEv);
          if (cd.body) cd.body.dispatchEvent(ifEv);
          const cvs = cd.querySelector('canvas');
          if (cvs) cvs.dispatchEvent(ifEv);
        });
      } catch (err) {}
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      if (!currentProject || !viewGame || !viewGame.classList.contains('is-active')) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      const iframe = stage.querySelector('iframe');
      if (!iframe || !iframe.contentWindow) return;

      const keyMap = {
        'KeyW': [{ key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }, { key: 'w', code: 'KeyW', keyCode: 87 }],
        'KeyS': [{ key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 }, { key: 's', code: 'KeyS', keyCode: 83 }],
        'KeyA': [{ key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 }, { key: 'a', code: 'KeyA', keyCode: 65 }],
        'KeyD': [{ key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 }, { key: 'd', code: 'KeyD', keyCode: 68 }],
        'Space': [{ key: ' ', code: 'Space', keyCode: 32 }, { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }]
      };

      const keysToSend = keyMap[e.code] || [{ key: e.key, code: e.code, keyCode: e.keyCode || e.which }];

      try {
        const cw = iframe.contentWindow;
        const cd = iframe.contentDocument;
        keysToSend.forEach(kDef => {
          const evInit = {
            key: kDef.key,
            code: kDef.code,
            keyCode: kDef.keyCode,
            which: kDef.keyCode,
            bubbles: true,
            cancelable: true,
            view: cw
          };
          const ifEv = new cw.KeyboardEvent('keyup', evInit);
          cd.dispatchEvent(ifEv);
          cw.dispatchEvent(ifEv);
          if (cd.body) cd.body.dispatchEvent(ifEv);
          const cvs = cd.querySelector('canvas');
          if (cvs) cvs.dispatchEvent(ifEv);
        });
      } catch (err) {}
    });

    btnPrev.addEventListener('click', () => step(-1));
    btnNext.addEventListener('click', () => step(1));

    window.addEventListener('hashchange', handleRoute);
  }

  /* ============================================================
     VIRTUAL GAMEPAD / KEYPAD ENGINE (FOR MOBILE & TOUCH)
     ============================================================ */
  let currentPadMode = 'dual'; // 'dual', 'arrows', 'wasd'

  function initVirtualGamepad() {
    const pad = $('virtual-gamepad');
    if (!pad) return;

    // Mode Switchers
    const modeBtns = pad.querySelectorAll('.btn-pad-mode');
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        audio().play('click');
        modeBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentPadMode = btn.dataset.padMode || 'dual';
        updatePadLabels();
      });
    });

    function updatePadLabels() {
      const upTag = pad.querySelector('.dpad-up .vkey-tag');
      const downTag = pad.querySelector('.dpad-down .vkey-tag');
      const leftTag = pad.querySelector('.dpad-left .vkey-tag');
      const rightTag = pad.querySelector('.dpad-right .vkey-tag');

      if (currentPadMode === 'arrows') {
        if (upTag) upTag.textContent = '▲';
        if (downTag) downTag.textContent = '▼';
        if (leftTag) leftTag.textContent = '◀';
        if (rightTag) rightTag.textContent = '▶';
      } else if (currentPadMode === 'wasd') {
        if (upTag) upTag.textContent = 'W';
        if (downTag) downTag.textContent = 'S';
        if (leftTag) leftTag.textContent = 'A';
        if (rightTag) rightTag.textContent = 'D';
      } else {
        if (upTag) upTag.textContent = 'W / ▲';
        if (downTag) downTag.textContent = 'S / ▼';
        if (leftTag) leftTag.textContent = 'A / ◀';
        if (rightTag) rightTag.textContent = 'D / ▶';
      }
    }

    // Key Map definition
    const KEYS = {
      up: {
        arrows: [{ key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }],
        wasd: [{ key: 'w', code: 'KeyW', keyCode: 87 }],
        dual: [
          { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
          { key: 'w', code: 'KeyW', keyCode: 87 }
        ]
      },
      down: {
        arrows: [{ key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 }],
        wasd: [{ key: 's', code: 'KeyS', keyCode: 83 }],
        dual: [
          { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
          { key: 's', code: 'KeyS', keyCode: 83 }
        ]
      },
      left: {
        arrows: [{ key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 }],
        wasd: [{ key: 'a', code: 'KeyA', keyCode: 65 }],
        dual: [
          { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
          { key: 'a', code: 'KeyA', keyCode: 65 }
        ]
      },
      right: {
        arrows: [{ key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 }],
        wasd: [{ key: 'd', code: 'KeyD', keyCode: 68 }],
        dual: [
          { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
          { key: 'd', code: 'KeyD', keyCode: 68 }
        ]
      },
      space: {
        arrows: [{ key: ' ', code: 'Space', keyCode: 32 }],
        wasd: [{ key: ' ', code: 'Space', keyCode: 32 }],
        dual: [{ key: ' ', code: 'Space', keyCode: 32 }]
      }
    };

    function sendKeyToTarget(eventType, keyDef) {
      const evInit = {
        key: keyDef.key,
        code: keyDef.code,
        keyCode: keyDef.keyCode,
        which: keyDef.keyCode,
        bubbles: true,
        cancelable: true,
        view: window
      };

      // Top window & document
      try {
        const ev = new KeyboardEvent(eventType, evInit);
        window.dispatchEvent(ev);
        document.dispatchEvent(ev);
      } catch (e) {}

      // Iframe window & canvas
      const iframe = document.querySelector('#stage iframe');
      if (iframe && iframe.contentWindow) {
        try {
          const cw = iframe.contentWindow;
          const cd = iframe.contentDocument;
          const ifEv = new cw.KeyboardEvent(eventType, { ...evInit, view: cw });
          cd.dispatchEvent(ifEv);
          cw.dispatchEvent(ifEv);
          if (cd.body) cd.body.dispatchEvent(ifEv);
          const canvas = cd.querySelector('canvas');
          if (canvas) canvas.dispatchEvent(ifEv);
        } catch (err) {}
      }
    }

    function dispatchVirtualKeys(action, eventType) {
      const modeKeyList = KEYS[action]?.[currentPadMode] || KEYS[action]?.dual || [];
      modeKeyList.forEach((k) => {
        sendKeyToTarget(eventType, k);
      });
    }

    // Attach touch & mouse events
    const buttons = pad.querySelectorAll('.vkey-btn');
    buttons.forEach((btn) => {
      const vkey = btn.dataset.vkey;
      if (!vkey) return;

      let isHeld = false;

      const handlePress = (e) => {
        e.preventDefault();
        if (isHeld) return;
        isHeld = true;
        btn.classList.add('is-pressed');
        if (navigator.vibrate) navigator.vibrate(12);
        dispatchVirtualKeys(vkey, 'keydown');
      };

      const handleRelease = (e) => {
        if (!isHeld) return;
        isHeld = false;
        btn.classList.remove('is-pressed');
        dispatchVirtualKeys(vkey, 'keyup');
      };

      // Touch events (instant responsive feedback)
      btn.addEventListener('touchstart', handlePress, { passive: false });
      btn.addEventListener('touchend', handleRelease, { passive: false });
      btn.addEventListener('touchcancel', handleRelease, { passive: false });

      // Mouse events
      btn.addEventListener('mousedown', handlePress);
      btn.addEventListener('mouseup', handleRelease);
      btn.addEventListener('mouseleave', handleRelease);
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Initialize
  buildFilters();
  buildCards();
  applyFilterAndSort();
  initEvents();
  initVirtualGamepad();
  handleRoute();
})();
