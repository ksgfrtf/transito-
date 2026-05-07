/* ============================================================
   TRÁNSITO DE VENUS — script.js (v5.0)
   Lógica centralizada. Sin frameworks. Sin librerías.
   ============================================================ */

/* ─── UTILS ─── */
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const hasPage = cls => document.body.classList.contains(cls);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);

/* ─── QUIZ DATA (fuente única de verdad) ─── */
const QUIZ_DATA = [
  {
    q: '¿Con qué frecuencia ocurre el tránsito de Venus?',
    opts: [
      'Cada año, como los eclipses solares',
      'En pares separados por ~8 años, con siglos de diferencia',
      'Exactamente cada 100 años',
      'Solo ha ocurrido tres veces en la historia'
    ],
    correct: 1,
    exp: 'El tránsito ocurre en pares separados por 8 años, pero entre un par y el siguiente pasan 105 o 121 años. El último fue en 2012; el próximo en 2117.',
    category: 'Fenómeno'
  },
  {
    q: '¿Cómo usaron los astrónomos del siglo XVIII el tránsito para medir la distancia Tierra–Sol?',
    opts: [
      'Comparando el brillo de Venus desde distintos puntos de la Tierra',
      'Midiendo la duración del tránsito y aplicando la paralaje solar',
      'Calculando la sombra que Venus proyectaba sobre la Luna',
      'Usando la velocidad de la luz para cronometrar el tiempo de viaje'
    ],
    correct: 1,
    exp: 'Desde dos puntos distintos de la Tierra, Venus describe trayectorias ligeramente diferentes sobre el disco solar. Midiendo esas diferencias (paralaje) y aplicando la tercera ley de Kepler, se obtuvo la unidad astronómica (UA).',
    category: 'Historia'
  },
  {
    q: '¿Por qué el tránsito de Venus es tan raro si Venus orbita más rápido que la Tierra?',
    opts: [
      'Porque la órbita de Venus es perfectamente circular',
      'Porque el plano orbital de Venus está inclinado ~3.4° respecto al de la Tierra',
      'Porque Venus siempre está del lado opuesto al Sol',
      'Porque la gravedad del Sol desvía a Venus en cada órbita'
    ],
    correct: 1,
    exp: 'La órbita de Venus está inclinada ~3.4° respecto a la eclíptica. Por eso, la mayoría de las veces Venus pasa "por encima" o "por debajo" del disco solar sin cruzarlo.',
    category: 'Órbitas'
  },
  {
    q: '¿Qué es el "efecto de gota negra" y por qué dificultó las mediciones históricas?',
    opts: [
      'Un halo luminoso que aparece alrededor de Venus durante el tránsito',
      'Una distorsión visual que hace que Venus parezca conectado al borde solar justo antes de entrar o salir',
      'La sombra que la luna de Venus proyecta sobre el Sol',
      'El oscurecimiento del Sol que ocurre durante la fase de mayor tránsito'
    ],
    correct: 1,
    exp: 'El efecto de gota negra es una deformación óptica causada por la atmósfera de Venus y la turbulencia atmosférica terrestre. Al contacto interior, Venus parece "pegarse" al borde del Sol, dificultando determinar el momento exacto de contacto.',
    category: 'Fenómeno'
  },
  {
    q: '¿Por qué detectar exoplanetas por tránsito es tan difícil?',
    opts: [
      'Porque los exoplanetas no tienen atmósfera detectable',
      'Porque la disminución de brillo es mínima: menos del 1% incluso para planetas grandes',
      'Porque las estrellas lejanas no emiten suficiente luz',
      'Porque los exoplanetas siempre están detrás de su estrella'
    ],
    correct: 1,
    exp: 'Incluso un planeta del tamaño de Júpiter bloqueando a su estrella produce solo ~1% de disminución en brillo. Un planeta como la Tierra bloquea apenas ~0.01%. Se necesitan fotómetros extraordinariamente precisos como los de Kepler o TESS.',
    category: 'Exoplanetas'
  },
  {
    q: '¿Qué información se puede extraer de la forma de una curva de luz de tránsito?',
    opts: [
      'Solo el período orbital del planeta',
      'Tamaño relativo del planeta, duración del tránsito, período orbital e indicios sobre la atmósfera',
      'La temperatura superficial exacta del planeta',
      'La composición química de la estrella huésped'
    ],
    correct: 1,
    exp: 'La profundidad de la curva revela el tamaño del planeta relativo a la estrella. La duración indica la velocidad orbital. El período se determina con múltiples tránsitos. Y pequeñas variaciones en la forma pueden revelar la presencia de atmósfera.',
    category: 'Exoplanetas'
  },
  {
    q: '¿En qué año se realizó la última observación del tránsito de Venus visible desde la Tierra?',
    opts: ['1999', '2004', '2012', '2020'],
    correct: 2,
    exp: 'El tránsito de Venus de junio de 2012 fue el último del siglo XXI. La próxima oportunidad de observarlo será el 10 y 11 de diciembre de 2117.',
    category: 'Historia'
  },
  {
    q: '¿Qué misión espacial descubrió la mayoría de los exoplanetas conocidos usando el método del tránsito?',
    opts: ['Hubble Space Telescope', 'Misión Kepler / K2', 'Voyager 2', 'Mars Reconnaissance Orbiter'],
    correct: 1,
    exp: 'La misión Kepler de la NASA (2009–2018) descubrió más de 2.600 exoplanetas confirmados usando el método del tránsito fotométrico. Su sucesora TESS continúa hoy ese trabajo.',
    category: 'Exoplanetas'
  }
];

/* ═══════════════════════════════════════════════════════════
   MÓDULO 1 — ESTRELLAS (todas las páginas)
   ═══════════════════════════════════════════════════════════ */
function initStars() {
  const canvas = $('#stars-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const layers = [
    { count: 120, size: [0.4, 1.0], speed: 0.010, opacity: [0.3, 0.7] },
    { count: 60,  size: [0.8, 1.5], speed: 0.025, opacity: [0.5, 0.9] },
    { count: 25,  size: [1.2, 2.2], speed: 0.045, opacity: [0.6, 1.0] }
  ];

  let W, H, stars = [];
  let mouseX = 0, mouseY = 0;
  let curMX = 0, curMY = 0;

  function buildStars() {
    stars = [];
    layers.forEach((l, li) => {
      for (let i = 0; i < l.count; i++) {
        const twinkle = Math.random() > 0.7;
        stars.push({
          x: Math.random(), y: Math.random(),
          size: rnd(l.size[0], l.size[1]),
          op: rnd(l.opacity[0], l.opacity[1]),
          speed: l.speed,
          layer: li,
          twinkle,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: rnd(0.008, 0.025)
        });
      }
    });
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function draw(ts) {
    ctx.clearRect(0, 0, W, H);
    curMX = lerp(curMX, mouseX, 0.04);
    curMY = lerp(curMY, mouseY, 0.04);

    stars.forEach(s => {
      const px = ((s.x * W + curMX * s.speed * 60) % W + W) % W;
      const py = ((s.y * H + curMY * s.speed * 40) % H + H) % H;

      let op = s.op;
      if (s.twinkle) {
        s.twinklePhase += s.twinkleSpeed;
        op *= 0.6 + 0.4 * Math.sin(s.twinklePhase);
      }

      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226,232,240,${op.toFixed(2)})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX - window.innerWidth  / 2) * -1;
    mouseY = (e.clientY - window.innerHeight / 2) * -1;
  });

  resize();
  buildStars();
  requestAnimationFrame(draw);
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 2 — NAVEGACIÓN (todas las páginas)
   ═══════════════════════════════════════════════════════════ */
function initNav() {
  const nav   = $('#main-nav');
  const burger= $('.nav-hamburger');
  const links = $('.nav-links');
  if (!nav) return;

  // Scroll shadow
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  // Hamburger
  if (burger && links) {
    burger.addEventListener('click', () => {
      const open = burger.classList.toggle('open');
      links.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
    });
    // Cerrar al hacer click en un link
    links.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        burger.classList.remove('open');
        links.classList.remove('open');
      }
    });
  }

  // Marcar link activo
  const path = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 3 — ANIMACIONES DE ENTRADA (todas las páginas)
   ═══════════════════════════════════════════════════════════ */
function initScrollAnimations() {
  // La clase .anim-hidden está definida en CSS — si JS falla, el contenido es visible
  const targets = $$('.info-card, .stat-item, .fact-item, .exosim-intro-card, .qz-question');

  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('anim-visible'));
    return;
  }

  targets.forEach((el, i) => {
    el.classList.add('anim-hidden');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('anim-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 4 — BLOQUES DE PREDICCIÓN GENÉRICOS
   Busca todos los .predict-block en la página y los inicializa
   ═══════════════════════════════════════════════════════════ */
function initPredictBlocks() {
  $$('.predict-block').forEach(block => {
    const opts    = $$('.predict-opt', block);
    const reveal  = $('.predict-reveal', block);
    const correct = parseInt(block.dataset.correct || '0', 10);

    if (!opts.length) return;

    opts.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        if (block.classList.contains('answered')) return;
        block.classList.add('answered');

        opts.forEach((b, j) => {
          b.disabled = true;
          if (j === correct) b.classList.add('pred-correct');
          else if (j === i)  b.classList.add('pred-wrong');
        });

        if (reveal) {
          const isRight = i === correct;
          const verdict = $('.predict-verdict', reveal);
          if (verdict) {
            verdict.className = 'predict-verdict ' + (isRight ? 'pred-ok' : 'pred-no');
            verdict.innerHTML = isRight
              ? '✓ &nbsp;Correcto'
              : '✕ &nbsp;No exactamente';
          }
          reveal.style.display = 'block';
          reveal.classList.add('reveal-anim');
        }
      });
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 5 — TIMELINE (index.html)
   ═══════════════════════════════════════════════════════════ */
function initTimeline() {
  const items = $$('.ht-item');
  if (!items.length) return;

  items.forEach(item => {
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');

    const toggle = () => {
      const isOpen = item.classList.contains('open');
      items.forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    };

    item.addEventListener('click', toggle);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 6 — CANVAS DE ÓRBITA (tierra.html)
   ═══════════════════════════════════════════════════════════ */
function initOrbitCanvas() {
  const canvas = $('#orbit-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, t = 0, animId;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width  = Math.min(rect.width || 460, 460);
    H = canvas.height = 260;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const sunR  = 28;
    const rV    = 75;   // radio órbita Venus
    const rE    = 125;  // radio órbita Tierra

    // Órbitas
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    [rV, rE].forEach(r => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Sol
    const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, sunR);
    sg.addColorStop(0, '#fef9c3');
    sg.addColorStop(0.5, '#fbbf24');
    sg.addColorStop(1, '#f97316');
    ctx.beginPath();
    ctx.arc(cx, cy, sunR, 0, Math.PI * 2);
    ctx.fillStyle = sg;
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(249,115,22,0.5)';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Posiciones
    const vAngle = t * 1.62;   // Venus ~1.62× más rápido
    const eAngle = t;
    const vx = cx + Math.cos(vAngle) * rV;
    const vy = cy + Math.sin(vAngle) * rV;
    const ex = cx + Math.cos(eAngle) * rE;
    const ey = cy + Math.sin(eAngle) * rE;

    // Línea de tránsito potencial
    const aligned = Math.abs(Math.sin(vAngle - eAngle)) < 0.12;
    if (aligned) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = 'rgba(249,115,22,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Venus
    const vg = ctx.createRadialGradient(vx - 2, vy - 2, 0, vx, vy, 9);
    vg.addColorStop(0, '#fde68a');
    vg.addColorStop(0.5, '#d97706');
    vg.addColorStop(1, '#92400e');
    ctx.beginPath();
    ctx.arc(vx, vy, 9, 0, Math.PI * 2);
    ctx.fillStyle = vg;
    ctx.shadowBlur = aligned ? 12 : 5;
    ctx.shadowColor = 'rgba(217,119,6,0.5)';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tierra
    const eg = ctx.createRadialGradient(ex - 3, ey - 3, 0, ex, ey, 11);
    eg.addColorStop(0, '#93c5fd');
    eg.addColorStop(0.5, '#2563eb');
    eg.addColorStop(1, '#1e3a8a');
    ctx.beginPath();
    ctx.arc(ex, ey, 11, 0, Math.PI * 2);
    ctx.fillStyle = eg;
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(37,99,235,0.4)';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Etiquetas
    ctx.font = '10px DM Mono, monospace';
    ctx.fillStyle = 'rgba(148,163,184,0.6)';
    ctx.textAlign = 'center';
    ctx.fillText('Venus', vx, vy + 20);
    ctx.fillText('Tierra', ex, ey + 22);
    ctx.fillText('Sol', cx, cy + sunR + 14);

    if (aligned) {
      ctx.font = '9px DM Mono, monospace';
      ctx.fillStyle = 'rgba(249,115,22,0.8)';
      ctx.fillText('¡Alineación!', cx, cy - sunR - 10);
    }

    t += 0.008;
    animId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { cancelAnimationFrame(animId); resize(); animId = requestAnimationFrame(draw); });
  resize();
  draw();
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 7 — SIMULACIÓN EXOPLANETAS
   ═══════════════════════════════════════════════════════════ */
function initExo() {
  const tCanvas  = $('#telescope-canvas');
  const lcCanvas = $('#lightcurve-canvas');
  if (!tCanvas || !lcCanvas) return;

  const tCtx  = tCanvas.getContext('2d');
  const lcCtx = lcCanvas.getContext('2d');

  /* ── Estado ── */
  const S = {
    running: false,
    challengeMode: false,
    astronomerMode: false,
    speed: 1,
    system: null,
    t: 0,
    lightCurveData: [],
    drawCursor: 0,
    predictionMade: false,
    predictionCorrect: null,
    revealedSystem: false,
    // Controles del usuario
    planetSize: 0.18,
    orbitalSpeed: 1.0,
    inclination: 0,
    starBrightness: 1.0,
    signalNoise: 0.2
  };

  /* ── Sistemas predefinidos ── */
  const SYSTEMS = {
    small:  { name:'Kepler-442b',  desc:'Supertierra en zona habitable', planetR:0.11, periodBase:8,  color:'#93c5fd', mass:'2.3 M⊕',  temp:'233 K', dist:'0.41 UA' },
    giant:  { name:'WASP-17b',     desc:'Júpiter caliente extremo',      planetR:0.26, periodBase:4,  color:'#fde68a', mass:'0.49 MJ', temp:'1550 K',dist:'0.05 UA' },
    multi:  { name:'Kepler-90g',   desc:'Sistema multiplanetario',       planetR:0.17, periodBase:6,  color:'#a78bfa', mass:'15.1 M⊕', temp:'292 K', dist:'0.71 UA' },
    none:   { name:'(Sin planeta)', desc:'Variación estelar estocástica',planetR:0,    periodBase:0,  color:'#f97316', mass:'—',       temp:'5800 K',dist:'—' }
  };

  /* ── HUD refs ── */
  const hudTL  = tCanvas.parentElement.querySelector('.hud-tl');
  const hudTR  = tCanvas.parentElement.querySelector('.hud-tr');
  const hudBL  = tCanvas.parentElement.querySelector('.hud-bl');
  const lcCounter = $('#lc-counter');

  /* ── Sliders lab ── */
  function bindSlider(id, key, fmt) {
    const sl  = $(`#${id}`);
    const val = $(`#${id}-val`);
    if (!sl) return;
    sl.value = S[key];
    if (val) val.textContent = fmt(S[key]);
    sl.addEventListener('input', () => {
      S[key] = parseFloat(sl.value);
      if (val) val.textContent = fmt(sl.value);
      if (S.system) regenerate();
    });
  }
  bindSlider('sl-size',       'planetSize',      v => `${(parseFloat(v)*100).toFixed(0)}%`);
  bindSlider('sl-speed',      'orbitalSpeed',    v => `${parseFloat(v).toFixed(1)}×`);
  bindSlider('sl-inclination','inclination',     v => `${parseFloat(v).toFixed(0)}°`);
  bindSlider('sl-brightness', 'starBrightness',  v => `${parseFloat(v).toFixed(2)}`);
  bindSlider('sl-noise',      'signalNoise',     v => `${(parseFloat(v)*100).toFixed(0)}%`);

  /* ── Botón generar ── */
  const btnGen = $('#btn-generate');
  if (btnGen) btnGen.addEventListener('click', generateSystem);

  /* ── Velocidades ── */
  $$('.speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.speed-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      S.speed = parseFloat(btn.dataset.speed);
    });
  });

  /* ── Modo astrónomo ── */
  const btnAstro = $('#btn-astronomer');
  const astroPanel = $('#astronomer-panel');
  if (btnAstro && astroPanel) {
    btnAstro.addEventListener('click', () => {
      S.astronomerMode = !S.astronomerMode;
      btnAstro.classList.toggle('active', S.astronomerMode);
      astroPanel.style.display = S.astronomerMode && S.system ? 'block' : 'none';
    });
  }

  /* ── Modo reto ── */
  const btnChallenge = $('#btn-challenge');
  const challengeBanner = $('#challenge-banner');
  if (btnChallenge) {
    btnChallenge.addEventListener('click', () => {
      S.challengeMode = !S.challengeMode;
      btnChallenge.classList.toggle('active', S.challengeMode);
      if (challengeBanner) challengeBanner.classList.toggle('active', S.challengeMode);
      generateSystem();
    });
  }

  /* ── Retry btn en quiz de simulación ── */
  const btnRetry = $('#btn-sim-retry');
  if (btnRetry) btnRetry.addEventListener('click', generateSystem);

  function generateSystem() {
    const keys = S.challengeMode
      ? Object.keys(SYSTEMS)
      : ['small','giant','multi'];
    S.system = keys[Math.floor(Math.random() * keys.length)];
    regenerate();
  }

  function regenerate() {
    const sys = SYSTEMS[S.system];

    // Detener loop anterior limpiamente
    S.running = false;
    S._looping = false;

    S.t = 0;
    S.drawCursor = 0;
    S.predictionMade = false;
    S.predictionCorrect = null;
    S.revealedSystem = !S.challengeMode;
    lastRafTime = 0;

    // Pre-calcular curva de luz
    S.lightCurveData = precomputeLightCurve(sys);

    // Mostrar UI
    const idle = $('#sim-idle');
    const main = $('#sim-main');
    if (idle) idle.style.display = 'none';
    if (main) { main.style.display = 'flex'; main.style.flexDirection = 'column'; }

    // Ocultar quiz hasta que la curva esté completa
    const simQuiz = $('#sim-quiz');
    if (simQuiz) simQuiz.style.opacity = '0.3';

    // Reiniciar quiz de simulación
    resetSimQuiz();

    // Actualizar banner challenge
    if (challengeBanner) {
      const txt = challengeBanner.querySelector('.challenge-text');
      if (txt) txt.textContent = S.challengeMode
        ? '¿Hay planeta o no? Observa la curva y decide'
        : 'Sistema cargado — observa el tránsito';
    }

    // Redimensionar canvases DESPUÉS de que el DOM sea visible
    requestAnimationFrame(() => {
      resizeCanvases();
      requestAnimationFrame(() => {
        S.running = true;
        S._looping = true;
        loopSim();
      });
    });
  }

  function precomputeLightCurve(sys) {
    const points = 300;
    const data = [];
    const pr = sys.planetR * S.planetSize / 0.18;
    const incRad = (S.inclination / 90) * 0.9;
    const noise = S.signalNoise * 0.008;
    const period = (sys.periodBase || 7) / S.orbitalSpeed;
    const transitFrac = 0.12 - incRad * 0.1;
    const brightness = S.starBrightness;

    for (let i = 0; i < points; i++) {
      const phase = (i / points);
      const phaseInCycle = phase % 1;
      let flux = brightness;

      if (sys.planetR > 0 && incRad < 0.85) {
        // Tránsito primario
        const dt = Math.abs(phaseInCycle - 0.5);
        if (dt < transitFrac) {
          const depth = (pr * pr) * brightness * (1 - (dt / transitFrac));
          flux -= depth * Math.min(1, (1 - dt / transitFrac) * 2);
        }
        // Occultación secundaria (más suave)
        const dt2 = Math.abs(phaseInCycle - 0.0);
        if (dt2 < transitFrac * 0.5) {
          flux -= (pr * pr * 0.05) * brightness;
        }
      }

      // Ruido
      flux += (Math.random() - 0.5) * noise;
      data.push({ phase: phaseInCycle, flux: clamp(flux, 0.85, 1.02) });
    }
    return data;
  }

  let lastRafTime = 0;
  function loopSim(ts = 0) {
    if (!S.running) { S._looping = false; return; }

    if (lastRafTime === 0) lastRafTime = ts;
    lastRafTime = ts;

    S._rafId = requestAnimationFrame(loopSim);

    drawTelescope();

    if (S.drawCursor < S.lightCurveData.length) {
      S.drawCursor = Math.min(S.drawCursor + Math.ceil(S.speed * 1.5), S.lightCurveData.length);
      drawLightCurve();
    } else {
      drawLightCurve();
      const simQuiz = $('#sim-quiz');
      if (simQuiz && parseFloat(simQuiz.style.opacity || 0) < 1) {
        simQuiz.style.transition = 'opacity 0.5s ease';
        simQuiz.style.opacity = '1';
      }
    }

    updateHUD();
    S.t += 0.006 * S.speed * S.orbitalSpeed;
  }

  function drawTelescope() {
    const c = tCanvas;
    const W = c.width, H = c.height;
    if (!W || !H) return;
    tCtx.clearRect(0, 0, W, H);

    const sys = SYSTEMS[S.system];
    const cx = W / 2, cy = H / 2;
    const starR = Math.min(W, H) * 0.26;

    // Fondo espacio
    const bg = tCtx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.7);
    bg.addColorStop(0, 'rgba(10,15,30,0.4)');
    bg.addColorStop(1, 'rgba(2,5,10,0)');
    tCtx.fillStyle = bg;
    tCtx.fillRect(0, 0, W, H);

    // Estrellas de fondo
    for (let i = 0; i < 40; i++) {
      const sx = (((i * 127.3 + 50) % W));
      const sy = (((i * 93.7 + 30) % H));
      const so = 0.2 + (Math.sin(S.t * 2 + i) + 1) * 0.2;
      tCtx.beginPath();
      tCtx.arc(sx, sy, 0.8, 0, Math.PI * 2);
      tCtx.fillStyle = `rgba(226,232,240,${so.toFixed(2)})`;
      tCtx.fill();
    }

    // Limb darkening de la estrella
    const ldg = tCtx.createRadialGradient(cx - starR * 0.2, cy - starR * 0.2, 0, cx, cy, starR);
    const sc = sys.color || '#fbbf24';
    ldg.addColorStop(0.0, lighten(sc, 0.4));
    ldg.addColorStop(0.5, sc);
    ldg.addColorStop(0.85, darken(sc, 0.3));
    ldg.addColorStop(1.0, 'rgba(0,0,0,0)');
    tCtx.beginPath();
    tCtx.arc(cx, cy, starR, 0, Math.PI * 2);
    tCtx.fillStyle = ldg;
    tCtx.shadowBlur = 25;
    tCtx.shadowColor = sc + '55';
    tCtx.fill();
    tCtx.shadowBlur = 0;

    // Planeta en tránsito
    if (sys.planetR > 0) {
      const pr = starR * sys.planetR * (S.planetSize / 0.18);
      const incRad = (S.inclination / 90) * 0.9;
      const phase = S.t % (Math.PI * 2);
      const px = cx + Math.cos(phase) * (starR * 1.35);
      const py = cy + Math.sin(phase) * (starR * 0.15) + incRad * starR * 0.3;

      tCtx.beginPath();
      tCtx.arc(px, py, pr, 0, Math.PI * 2);
      tCtx.fillStyle = '#050810';
      tCtx.shadowBlur = 8;
      tCtx.shadowColor = 'rgba(0,0,0,0.8)';
      tCtx.fill();
      tCtx.shadowBlur = 0;

      // Halo de atmósfera
      const atm = tCtx.createRadialGradient(px, py, pr * 0.8, px, py, pr * 1.35);
      atm.addColorStop(0, 'transparent');
      atm.addColorStop(1, 'rgba(96,165,250,0.07)');
      tCtx.beginPath();
      tCtx.arc(px, py, pr * 1.35, 0, Math.PI * 2);
      tCtx.fillStyle = atm;
      tCtx.fill();

      if (!S.challengeMode || S.revealedSystem) {
        tCtx.font = `${Math.max(9, W * 0.018)}px DM Mono, monospace`;
        tCtx.fillStyle = 'rgba(148,163,184,0.5)';
        tCtx.textAlign = 'center';
        tCtx.fillText(sys.name, px, py + pr + 14);
      }
    } else {
      // Ruido estelar
      for (let i = 0; i < 6; i++) {
        const angle = S.t * (i + 1) * 0.3;
        const flareR = starR * (0.95 + Math.sin(S.t * 2.3 + i) * 0.04);
        const fx = cx + Math.cos(angle) * flareR;
        const fy = cy + Math.sin(angle) * flareR * 0.15;
        tCtx.beginPath();
        tCtx.arc(fx, fy, 3, 0, Math.PI * 2);
        tCtx.fillStyle = `rgba(251,191,36,${(0.3 + Math.sin(S.t + i) * 0.2).toFixed(2)})`;
        tCtx.fill();
      }
    }
  }

  function drawLightCurve() {
    const W = lcCanvas.width, H = lcCanvas.height;
    if (!W || !H) return;
    lcCtx.clearRect(0, 0, W, H);

    const pad = { t: 12, b: 24, l: 38, r: 12 };
    const iW = W - pad.l - pad.r;
    const iH = H - pad.t - pad.b;

    // Grid de fondo
    lcCtx.strokeStyle = 'rgba(255,255,255,0.04)';
    lcCtx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (iH / 4) * i;
      lcCtx.beginPath();
      lcCtx.moveTo(pad.l, y);
      lcCtx.lineTo(pad.l + iW, y);
      lcCtx.stroke();
    }
    for (let i = 0; i <= 6; i++) {
      const x = pad.l + (iW / 6) * i;
      lcCtx.beginPath();
      lcCtx.moveTo(x, pad.t);
      lcCtx.lineTo(x, pad.t + iH);
      lcCtx.stroke();
    }

    // Ejes
    lcCtx.strokeStyle = 'rgba(255,255,255,0.15)';
    lcCtx.lineWidth = 1;
    lcCtx.beginPath();
    lcCtx.moveTo(pad.l, pad.t);
    lcCtx.lineTo(pad.l, pad.t + iH);
    lcCtx.lineTo(pad.l + iW, pad.t + iH);
    lcCtx.stroke();

    // Etiquetas eje Y
    lcCtx.font = '9px DM Mono, monospace';
    lcCtx.fillStyle = 'rgba(148,163,184,0.5)';
    lcCtx.textAlign = 'right';
    const fluxMin = 0.9, fluxMax = 1.02;
    ['1.00', '0.97', '0.94', '0.91'].forEach((label, i) => {
      const y = pad.t + (iH / 3) * i;
      lcCtx.fillText(label, pad.l - 4, y + 3);
    });
    lcCtx.textAlign = 'center';
    lcCtx.fillText('Fase', pad.l + iW / 2, H - 2);

    // Datos hasta cursor
    const pts = S.lightCurveData.slice(0, S.drawCursor);
    if (pts.length < 2) return;

    // Área bajo la curva
    const gradient = lcCtx.createLinearGradient(0, pad.t, 0, pad.t + iH);
    gradient.addColorStop(0, 'rgba(249,115,22,0.15)');
    gradient.addColorStop(1, 'rgba(249,115,22,0)');

    lcCtx.beginPath();
    pts.forEach((p, i) => {
      const x = pad.l + (i / (S.lightCurveData.length - 1)) * iW;
      const y = pad.t + iH - ((p.flux - fluxMin) / (fluxMax - fluxMin)) * iH;
      i === 0 ? lcCtx.moveTo(x, y) : lcCtx.lineTo(x, y);
    });
    lcCtx.lineTo(pad.l + ((pts.length - 1) / (S.lightCurveData.length - 1)) * iW, pad.t + iH);
    lcCtx.lineTo(pad.l, pad.t + iH);
    lcCtx.closePath();
    lcCtx.fillStyle = gradient;
    lcCtx.fill();

    // Línea de señal
    lcCtx.beginPath();
    lcCtx.strokeStyle = 'rgba(249,115,22,0.8)';
    lcCtx.lineWidth = 1.5;
    pts.forEach((p, i) => {
      const x = pad.l + (i / (S.lightCurveData.length - 1)) * iW;
      const y = pad.t + iH - ((p.flux - fluxMin) / (fluxMax - fluxMin)) * iH;
      i === 0 ? lcCtx.moveTo(x, y) : lcCtx.lineTo(x, y);
    });
    lcCtx.stroke();

    // Línea base (flux 1.0)
    const baseY = pad.t + iH - ((1.0 - fluxMin) / (fluxMax - fluxMin)) * iH;
    lcCtx.beginPath();
    lcCtx.strokeStyle = 'rgba(96,165,250,0.3)';
    lcCtx.lineWidth = 1;
    lcCtx.setLineDash([4, 4]);
    lcCtx.moveTo(pad.l, baseY);
    lcCtx.lineTo(pad.l + iW, baseY);
    lcCtx.stroke();
    lcCtx.setLineDash([]);

    // Cursor de avance
    if (S.drawCursor < S.lightCurveData.length) {
      const cx = pad.l + ((S.drawCursor - 1) / (S.lightCurveData.length - 1)) * iW;
      lcCtx.beginPath();
      lcCtx.strokeStyle = 'rgba(251,191,36,0.6)';
      lcCtx.lineWidth = 1;
      lcCtx.setLineDash([2, 3]);
      lcCtx.moveTo(cx, pad.t);
      lcCtx.lineTo(cx, pad.t + iH);
      lcCtx.stroke();
      lcCtx.setLineDash([]);
    }

    if (lcCounter) {
      const pct = Math.round((S.drawCursor / S.lightCurveData.length) * 100);
      lcCounter.textContent = `${pct}%`;
    }
  }

  function updateHUD() {
    if (!S.system) return;
    const sys = SYSTEMS[S.system];
    const phasePct = Math.round(((S.t % (Math.PI * 2)) / (Math.PI * 2)) * 100);

    if (hudTL) hudTL.innerHTML =
      `SYS: ${S.revealedSystem ? sys.name : '???'}<br>` +
      `FASE: ${phasePct}%<br>` +
      `INC: ${S.inclination.toFixed(0)}°`;

    if (hudTR) hudTR.innerHTML =
      `SPEED: ${S.speed}×<br>` +
      `FLUX: ${S.lightCurveData[Math.min(S.drawCursor - 1, S.lightCurveData.length - 1)]?.flux?.toFixed(4) || '—'}<br>` +
      `NOISE: ${(S.signalNoise * 100).toFixed(0)}%`;

    if (hudBL) {
      const transit = sys.planetR > 0 && Math.abs(Math.sin(S.t)) < 0.15;
      hudBL.innerHTML = transit
        ? `<span class="hud-alert">▶ TRÁNSITO DETECTADO</span>`
        : `◯ MONITOREANDO`;
    }

    updateAstronomerPanel(sys);
  }

  function updateAstronomerPanel(sys) {
    if (!S.astronomerMode) return;
    const ap = $('#astronomer-panel');
    if (!ap || ap.style.display === 'none') return;

    const pr = sys.planetR * (S.planetSize / 0.18);
    const depth = (pr * pr * S.starBrightness * 100).toFixed(2);
    const period = ((sys.periodBase || 8) / S.orbitalSpeed).toFixed(1);
    const rRatio = (pr * 100).toFixed(1);
    const sma = (sys.dist || '—');
    const temp = sys.temp || '—';

    $('#astro-depth').textContent   = depth + '%';
    $('#astro-period').textContent  = period + ' h';
    $('#astro-rratio').textContent  = rRatio + '%';
    $('#astro-temp').textContent    = S.revealedSystem ? temp : '—';
    $('#astro-dist').textContent    = S.revealedSystem ? sma : '—';
    $('#astro-mass').textContent    = S.revealedSystem ? (sys.mass || '—') : '—';
  }

  /* ── Quiz de simulación ── */
  function resetSimQuiz() {
    const simQuiz = $('#sim-quiz');
    if (!simQuiz) return;
    const opts = $$('.quiz-option', simQuiz);
    const result = $('#quiz-result', simQuiz);
    opts.forEach(o => { o.disabled = false; o.classList.remove('q-correct','q-wrong'); });
    if (result) result.style.display = 'none';
    S.predictionMade = false;
  }

  $$('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => {
      if (S.predictionMade) return;
      S.predictionMade = true;

      const simQuiz = $('#sim-quiz');
      const opts = $$('.quiz-option', simQuiz);
      opts.forEach(o => { o.disabled = true; });

      const isYes = btn.dataset.answer === 'yes';
      const hasP  = S.system !== 'none';
      const correct = isYes === hasP;
      S.predictionCorrect = correct;

      // Marcar correcta/incorrecta
      opts.forEach(o => {
        const oIsYes = o.dataset.answer === 'yes';
        if (oIsYes === hasP) o.classList.add('q-correct');
        else if (o === btn) o.classList.add('q-wrong');
      });

      // Revelar sistema en modo challenge
      if (S.challengeMode) {
        S.revealedSystem = true;
        const sys = SYSTEMS[S.system];
        const banner = challengeBanner?.querySelector('.challenge-text');
        if (banner) banner.textContent = `Sistema: ${sys.name} — ${sys.desc}`;
      }

      // Mostrar resultado
      const result = $('#quiz-result');
      if (result) {
        result.style.display = 'block';
        const icon  = result.querySelector('.quiz-result-icon');
        const verd  = result.querySelector('.quiz-result-verdict');
        const exp   = result.querySelector('.quiz-result-explanation');
        const sys   = SYSTEMS[S.system];
        if (icon) icon.textContent = correct ? '✓' : '✗';
        if (verd) {
          verd.style.color = correct ? '#22c55e' : '#f87171';
          verd.textContent = correct ? '¡Correcto!' : 'No exactamente';
        }
        if (exp) {
          exp.textContent = hasP
            ? `El sistema muestra una señal de tránsito consistente con ${sys.name}: ${sys.desc}. La curva de luz revela una disminución de ~${(sys.planetR * sys.planetR * 100).toFixed(1)}% en el flujo estelar.`
            : 'No se detecta ningún planeta. Las variaciones son ruido estelar intrínseco, no tránsitos.';
        }

        // Astrónomo
        if (S.astronomerMode && astroPanel) {
          astroPanel.style.display = 'block';
          updateAstronomerPanel(sys);
        }
      }
    });
  });

  /* ── Helpers de color ── */
  function hexToRGB(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  }
  function lighten(hex, amount) {
    const { r, g, b } = hexToRGB(hex);
    return `rgb(${Math.min(255, r + 255 * amount)},${Math.min(255, g + 255 * amount)},${Math.min(255, b + 255 * amount)})`;
  }
  function darken(hex, amount) {
    const { r, g, b } = hexToRGB(hex);
    return `rgb(${Math.max(0, r - 255 * amount)},${Math.max(0, g - 255 * amount)},${Math.max(0, b - 255 * amount)})`;
  }

  /* ── Resize canvases ── */
  function resizeCanvases() {
    // Telescopio: usa el .telescope-frame como referencia
    const tFrame = tCanvas.closest('.telescope-frame') || tCanvas.parentElement;
    if (tFrame && tFrame.clientWidth > 0) {
      tCanvas.width  = tFrame.clientWidth;
      tCanvas.height = tFrame.clientHeight || Math.round(tFrame.clientWidth * 9 / 16);
    } else {
      // Fallback: medir el contenedor de la fila
      const row = tCanvas.closest('.sim-telescope-row');
      if (row && row.clientWidth > 0) {
        const w = row.clientWidth - 48; // restar padding
        tCanvas.width  = w;
        tCanvas.height = Math.round(w * 9 / 16);
      }
    }

    // Curva de luz
    const lcRow = lcCanvas.closest('.sim-light-row') || lcCanvas.parentElement;
    if (lcRow && lcRow.clientWidth > 0) {
      lcCanvas.width  = lcRow.clientWidth - 48;
      lcCanvas.height = 160;
    } else {
      lcCanvas.width  = Math.max(lcCanvas.parentElement.clientWidth, 300);
      lcCanvas.height = 160;
    }
  }

  window.addEventListener('resize', () => {
    resizeCanvases();
    if (S.running) { drawTelescope(); drawLightCurve(); }
  });

  /* ── QR ── */
  const qrImg = $('#qr-img');
  if (qrImg) {
    const url = 'https://thejuanz.github.io/transito-de-venus/exoplanetas.html';
    const encoded = encodeURIComponent(url);
    const src = `https://api.qrserver.com/v1/create-qr-code/?data=${encoded}&size=180x180&color=000000&bgcolor=ffffff&qzone=1`;
    qrImg.src = src;
    qrImg.onerror = () => {
      const fallback = $('#qr-fallback');
      if (fallback) {
        fallback.style.display = 'block';
        qrImg.style.display = 'none';
      }
    };
  }

  /* Indicador de inclinación */
  const slInc = $('#sl-inclination');
  const incInd = $('#inclination-indicator');
  if (slInc && incInd) {
    const updateIncInd = () => {
      const v = parseFloat(slInc.value);
      incInd.className = 'inclination-indicator';
      if (v < 30) { incInd.classList.add('transit-yes'); incInd.textContent = '✓ Tránsito visible'; }
      else if (v < 70) { incInd.classList.add('transit-partial'); incInd.textContent = '~ Tránsito parcial'; }
      else { incInd.classList.add('transit-no'); incInd.textContent = '✕ Sin tránsito'; }
    };
    slInc.addEventListener('input', updateIncInd);
    updateIncInd();
  }
}

/* ═══════════════════════════════════════════════════════════
   MÓDULO 8 — QUIZ FINAL
   ═══════════════════════════════════════════════════════════ */
function initFinalQuiz() {
  const container  = $('#quiz-container');
  if (!container) return;

  const progressFill = $('#quiz-progress-fill');
  const progressCur  = $('#quiz-progress-cur');
  const progressTot  = $('#quiz-progress-tot');

  let current = 0;
  let score   = 0;
  const answers = [];

  // Poblar total
  if (progressTot) progressTot.textContent = QUIZ_DATA.length;

  function renderQuestion(idx) {
    const q = QUIZ_DATA[idx];
    if (!q) { renderResult(); return; }

    const pct = (idx / QUIZ_DATA.length) * 100;
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressCur)  progressCur.textContent  = idx + 1;

    container.innerHTML = `
      <div class="qz-question">
        <div class="qz-num">Pregunta ${idx + 1} de ${QUIZ_DATA.length} — <em>${q.category}</em></div>
        <div class="qz-text">${q.q}</div>
        <div class="qz-options">
          ${q.opts.map((o, i) => `
            <button class="qz-option" data-idx="${i}" aria-label="${o}">
              <span class="qz-option-letter">${String.fromCharCode(65+i)}</span>
              <span>${o}</span>
            </button>
          `).join('')}
        </div>
      </div>`;

    $$('.qz-option', container).forEach(btn => {
      btn.addEventListener('click', () => selectAnswer(parseInt(btn.dataset.idx), q, btn));
    });
  }

  function selectAnswer(chosen, q, btn) {
    $$('.qz-option', container).forEach(b => b.disabled = true);
    const isCorrect = chosen === q.correct;
    if (isCorrect) score++;
    answers.push({ q: q.q, correct: isCorrect });

    $$('.qz-option', container).forEach((b, i) => {
      if (i === q.correct) b.classList.add('correct');
      else if (b === btn)  b.classList.add('wrong');
    });

    // Feedback
    const opts = $('.qz-options', container);
    const fb = document.createElement('div');
    fb.className = 'qz-feedback';
    fb.innerHTML = `<strong>${isCorrect ? '✓ Correcto' : '✗ Incorrecto'}</strong> — ${q.exp}`;
    opts.after(fb);

    // Botón siguiente
    const nBtn = document.createElement('button');
    nBtn.className = 'btn-primary';
    nBtn.style.marginTop = '1.5rem';
    nBtn.textContent = current < QUIZ_DATA.length - 1 ? 'Siguiente pregunta →' : 'Ver resultado final →';
    nBtn.addEventListener('click', () => {
      current++;
      renderQuestion(current);
    });
    container.firstElementChild.append(nBtn);
  }

  function renderResult() {
    if (progressFill) progressFill.style.width = '100%';
    if (progressCur)  progressCur.textContent  = QUIZ_DATA.length;

    const profiles = [
      { min: 8, emoji: '🔭', title: 'Astrónomo Experto',   msg: 'Conocimiento excepcional del tránsito de Venus y la astronomía de exoplanetas. Estás listo para liderar una expedición de observación.' },
      { min: 6, emoji: '⭐', title: 'Observador Avanzado', msg: 'Sólida comprensión de los fenómenos astronómicos. Con algo más de práctica, podrías descubrir un exoplaneta tú mismo.' },
      { min: 4, emoji: '🌙', title: 'Astrónomo Amateur',   msg: 'Buenas bases sobre el tránsito y los métodos de detección. Continúa explorando la simulación para profundizar.' },
      { min: 0, emoji: '🪐', title: 'Explorador Curioso',  msg: 'Has dado el primer paso en el fascinante mundo de la astronomía. El universo tiene muchos secretos esperándote.' }
    ];
    const profile = profiles.find(p => score >= p.min);

    const breakdown = answers.map((a, i) => {
      const short = a.q.length > 60 ? a.q.slice(0, 60) + '…' : a.q;
      return `<div class="result-breakdown-item">
        <span>${short}</span>
        <span class="${a.correct ? 'ri-correct' : 'ri-wrong'}">${a.correct ? '✓' : '✗'}</span>
      </div>`;
    }).join('');

    container.innerHTML = `
      <div class="quiz-result-final">
        <div class="result-score-circle">
          <div class="result-score-inner">
            <span class="result-score-num">${score}</span>
            <span class="result-score-den">/${QUIZ_DATA.length}</span>
          </div>
        </div>
        <div class="result-profile-badge">${profile.emoji}</div>
        <div class="result-profile-title">${profile.title}</div>
        <div class="result-message">${profile.msg}</div>
        <div class="result-breakdown">${breakdown}</div>
        <div class="result-actions">
          <button class="btn-primary" id="btn-retake">Repetir quiz</button>
          <a href="index.html" class="btn-primary btn-primary-alt">← Volver al inicio</a>
        </div>
      </div>`;

    $('#btn-retake')?.addEventListener('click', () => {
      current = 0; score = 0; answers.length = 0;
      renderQuestion(0);
    });
  }

  renderQuestion(0);
}

/* ═══════════════════════════════════════════════════════════
   INIT — por página
   ═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Siempre
  initStars();
  initNav();
  initScrollAnimations();
  initPredictBlocks();

  // Por página
  if (hasPage('page-home'))          initTimeline();
  if (hasPage('page-tierra'))        initOrbitCanvas();
  if (hasPage('page-exoplanetas'))   initExo();
  if (hasPage('page-quiz'))          initFinalQuiz();
});
