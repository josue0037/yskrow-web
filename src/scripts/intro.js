// Intro de la primera visita: un carácter que va cambiando hasta formar Y-S-K-R-O-W, la palabra completa,
// un enjambre de esas mismas letras que se pierde entre sí y forma una galaxia. La galaxia se queda sola
// un segundo y viaja al lugar de la nube del hero. Ahí aterriza en un canvas propio, dentro del contenedor
// de la nube, y se abre y se disuelve mientras la nube aparece debajo; la página aparece poco a poco.
// Canvas 2D a pantalla completa; sin dependencias.

const WORD = 'YSKROW';
const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+<>/=?';
const INK = '#f4f4f7';
const ACCENT = '#3ddc97';
const FONT = '"Azeret Mono Variable", "Azeret Mono", ui-monospace, Consolas, monospace';

// Tiempos (ms)
const T_START = 450;          // negro antes del primer carácter
const T_SCRAMBLE = 110;       // caracteres al azar antes de cada letra
const T_LETTER = 300;         // duración de cada letra (scramble + letra fija)
const T_WORD_IN = 650;        // la W va a su lugar y aparecen las demás
const T_WORD_HOLD = 450;
const T_SPAWN = 1300;         // tiempo en que van naciendo las letras del enjambre
const T_DRIFT = 550;          // cada letra flota libre antes de buscar su lugar en la galaxia
const T_CONVERGE = 1700;
const T_GALAXY_HOLD = 1000;   // la galaxia, sola, un segundo
const T_MOVE = 1500;          // viaje a la nube
const T_DISSOLVE = 1900;      // ya dentro de la nube, la galaxia se abre y se disuelve en ella
const T_REVEAL_DELAY = 600;   // desde que empieza el viaje hasta que aparece el resto de la página
const T_CLEANUP = 2600;       // tiempo para que terminen las transiciones de la página

const CYCLE_END = T_START + WORD.length * T_LETTER;
const WORD_START = CYCLE_END;
const SWARM_START = WORD_START + T_WORD_IN + T_WORD_HOLD;
const FORMED_AT = SWARM_START + T_SPAWN + T_DRIFT + T_CONVERGE;
const MOVE_START = FORMED_AT + T_GALAXY_HOLD;
const MOVE_END = MOVE_START + T_MOVE;

const GALAXY_ARMS = 3;
const GALAXY_TILT = 0.42;     // disco inclinado (aplasta el eje vertical)
const GALAXY_ROT = -0.38;     // giro del disco en pantalla (rad)
const MAX_DPR = 2;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const easeOut = (v) => 1 - Math.pow(1 - v, 3);
const lerp = (a, b, k) => a + (b - a) * k;
const smoothstep = (a, b, v) => { const k = clamp01((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/** Letras pre-dibujadas (blanco y verde) para pintar cientos por cuadro sin fillText. */
function makeSprites() {
  const size = 64;
  const make = (ch, color) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.font = `500 ${size * 0.72}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(ch, size / 2, size / 2 + size * 0.04);
    return c;
  };
  return { ink: [...WORD].map((ch) => make(ch, INK)), accent: [...WORD].map((ch) => make(ch, ACCENT)) };
}

/**
 * @param {HTMLElement} root  capa de la intro (contiene el canvas y el botón de saltar)
 * @param {{ onCloud: () => void, onReveal: () => void, onDone: () => void }} hooks
 */
export function runIntro(root, hooks) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    hooks.onCloud(); hooks.onReveal(); hooks.onDone();
    return;
  }

  let w = 0, h = 0, dpr = 1;
  const resize = () => {
    w = window.innerWidth; h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const startWidth = w;

  const sprites = makeSprites();
  const bigSize = Math.min(w / 8.5, h / 5, 112);
  ctx.font = `500 ${bigSize}px ${FONT}`;
  const advance = ctx.measureText('W').width * 1.08;
  const cx = w / 2, cy = h / 2;
  const slotX = (i) => cx + (i - (WORD.length - 1) / 2) * advance;
  const galaxyR = Math.min(w, h) * (w < 700 ? 0.44 : 0.36);

  // ---- Enjambre / galaxia ----
  const count = Math.round(Math.min(1100, Math.max(520, (w * h) / 1300)));
  const particles = Array.from({ length: count }, (_, i) => {
    const isWord = i < WORD.length;
    const slot = isWord ? i : Math.floor(Math.random() * WORD.length);
    const spawn = isWord ? 0 : Math.pow(i / count, 0.85) * T_SPAWN;
    const dir = Math.random() * Math.PI * 2;
    const speed = isWord ? 30 + Math.random() * 40 : 60 + Math.random() * 200;
    const core = Math.random() < 0.22;
    const rr = core ? Math.pow(Math.random(), 1.6) * 0.22 : 0.12 + Math.pow(Math.random(), 0.75) * 0.88;
    const arm = Math.floor(Math.random() * GALAXY_ARMS);
    // Un poco de polvo entre brazos (halo) para que el disco se vea lleno, no solo líneas
    const halo = !core && Math.random() < 0.18;
    const spread = core || halo ? Math.PI : 0.55 * (1 - rr * 0.35);
    return {
      ch: isWord ? i : Math.floor(Math.random() * WORD.length),
      ox: slotX(slot) + (isWord ? 0 : gauss() * advance * 0.3),
      oy: cy + (isWord ? 0 : gauss() * bigSize * 0.25),
      vx: Math.cos(dir) * speed,
      vy: Math.sin(dir) * speed,
      spawn,
      startSize: isWord ? bigSize : 14 + Math.random() * 16,
      size: core ? 6 + Math.random() * 5 : 6 + Math.random() * 8 * (1 - rr * 0.5),
      r: rr,
      theta: (arm / GALAXY_ARMS) * Math.PI * 2 + rr * 3.8 + gauss() * spread,
      z: gauss() * (core ? 0.08 : 0.04),
      alpha: halo ? 0.25 + Math.random() * 0.25 : core ? 0.95 : 0.45 + Math.random() * 0.5 * (1 - rr * 0.5),
      green: !core && Math.random() < 0.35,
    };
  });

  let raf = 0;
  let finished = false;
  let landing = null;   // canvas de la galaxia dentro de la nube, una vez que aterriza
  let cloudShown = false;
  let revealShown = false;
  const t0 = performance.now();

  const showCloud = () => { if (!cloudShown) { cloudShown = true; hooks.onCloud(); } };
  const showReveal = () => { if (!revealShown) { revealShown = true; hooks.onReveal(); } };

  const finish = (skipped) => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    showCloud(); showReveal();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKey);
    root.classList.add('is-out');
    window.setTimeout(() => { root.remove(); }, skipped ? 500 : 50);
    if (landing) {
      const done = landing.canvas;
      landing = null;
      done.classList.add('is-out');
      window.setTimeout(() => done.remove(), skipped ? 500 : 0);
    }
    window.setTimeout(hooks.onDone, T_CLEANUP);
  };

  const onResize = () => {
    // En móvil la barra del navegador cambia el alto; solo un cambio de ancho rompe la escena
    if (Math.abs(window.innerWidth - startWidth) > 40) finish(true);
    else resize();
  };
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(true); };
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKey);
  root.querySelector('[data-intro-skip]')?.addEventListener('click', () => finish(true));

  // Destino: centro y tamaño de la nube del hero
  const cloudTarget = () => {
    const box = document.getElementById('canvas-container')?.getBoundingClientRect();
    if (!box || box.width === 0) return { x: cx, y: cy, scale: 0.6 };
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, scale: (Math.min(box.width, box.height) * 0.32) / galaxyR };
  };
  let target = null;

  /** Posición de una partícula en la galaxia (girando: el centro gira más rápido que el borde). */
  const galaxyPoint = (p, time, gx, gy, scale) => {
    const omega = 0.22 / Math.sqrt(p.r + 0.06);
    const a = p.theta + omega * (time / 1000);
    const lx = Math.cos(a) * p.r * galaxyR;
    const ly = (Math.sin(a) * GALAXY_TILT + p.z) * p.r * galaxyR + p.z * galaxyR * 0.4;
    const cos = Math.cos(GALAXY_ROT), sin = Math.sin(GALAXY_ROT);
    return { x: gx + (lx * cos - ly * sin) * scale, y: gy + (lx * sin + ly * cos) * scale, front: Math.sin(a) };
  };

  /** Pasa la galaxia a un canvas dentro del contenedor de la nube, en la misma posición en pantalla. */
  const land = () => {
    const host = document.getElementById('canvas-container');
    const box = host?.getBoundingClientRect();
    if (!host || !box || box.width === 0 || !target) return false;
    const c = document.createElement('canvas');
    c.className = 'intro-landing';
    c.setAttribute('aria-hidden', 'true');
    c.width = Math.round(box.width * dpr);
    c.height = Math.round(box.height * dpr);
    const lctx = c.getContext('2d');
    if (!lctx) return false;
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    host.appendChild(c);
    landing = { canvas: c, ctx: lctx, w: box.width, h: box.height, x: target.x - box.left, y: target.y - box.top };
    return true;
  };

  const drawBig = (ch, x, y, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `500 ${bigSize}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(61, 220, 151, 0.55)';
    ctx.shadowBlur = bigSize * 0.35;
    ctx.fillStyle = INK;
    ctx.fillText(ch, x, y);
    ctx.restore();
  };

  const drawCycle = (t) => {
    if (t < T_START) return;
    const step = Math.min(WORD.length - 1, Math.floor((t - T_START) / T_LETTER));
    const within = t - T_START - step * T_LETTER;
    const ch = within < T_SCRAMBLE
      ? SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]
      : WORD[step];
    drawBig(ch, cx, cy, within < T_SCRAMBLE ? 0.55 : 1);
  };

  const drawWord = (t) => {
    const k = easeOut(clamp01((t - WORD_START) / T_WORD_IN));
    const last = WORD.length - 1;
    drawBig(WORD[last], lerp(cx, slotX(last), k), cy, 1);
    for (let i = 0; i < last; i++) drawBig(WORD[i], slotX(i), cy + (1 - k) * 10, k);
  };

  /**
   * @param {CanvasRenderingContext2D} c  dónde pintar (la capa de la intro o el canvas dentro de la nube)
   * @param {number} spread  >1 abre la galaxia (las letras se separan sin crecer) al disolverse
   */
  const drawSwarm = (c, t, gx, gy, scale, fade, spread) => {
    const ts = t - SWARM_START;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const p of particles) {
      const u = ts - p.spawn;
      if (u < 0) continue;
      // Libre: sale disparada de su letra y frena, girando un poco alrededor del centro
      const us = u / 1000;
      const travel = (1 - Math.exp(-us * 1.4)) / 1.4;
      const sx = p.ox + p.vx * travel;
      const sy = p.oy + p.vy * travel;
      const k = easeInOut(clamp01((u - T_DRIFT) / T_CONVERGE));
      const g = galaxyPoint(p, t, gx, gy, scale * spread);
      const x = lerp(sx, g.x, k);
      const y = lerp(sy, g.y, k);
      const size = lerp(p.startSize, p.size * (0.85 + 0.15 * g.front) * Math.max(scale, 0.5), k);
      const born = clamp01(u / 220);
      const alpha = born * lerp(1, p.alpha * (0.8 + 0.2 * g.front), k) * fade;
      if (alpha <= 0.01) continue;
      // Mientras flotan, de vez en cuando cambian de letra: se pierden entre ellas
      if (k < 1 && Math.random() < 0.015) p.ch = Math.floor(Math.random() * WORD.length);
      const sprite = (p.green ? sprites.accent : sprites.ink)[p.ch];
      const s = size * 1.4;
      c.globalAlpha = alpha;
      c.drawImage(sprite, x - s / 2, y - s / 2, s, s);
    }
    c.restore();

    // Brillo del núcleo
    const formed = smoothstep(SWARM_START + T_SPAWN, FORMED_AT, t);
    if (formed > 0) {
      const rad = galaxyR * 0.32 * scale;
      const glow = c.createRadialGradient(gx, gy, 0, gx, gy, rad);
      glow.addColorStop(0, `rgba(220, 255, 238, ${0.22 * formed * fade})`);
      glow.addColorStop(1, 'rgba(61, 220, 151, 0)');
      c.fillStyle = glow;
      c.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }
  };

  // Ya en la nube: la galaxia sigue girando, se abre y se apaga mientras la nube 3D aparece debajo
  const frameLanding = (now) => {
    if (!landing) return;
    const t = now - t0;
    const u = clamp01((t - MOVE_END) / T_DISSOLVE);
    const { ctx: c, w: lw, h: lh, x, y } = landing;
    c.clearRect(0, 0, lw, lh);
    drawSwarm(c, t, x, y, target.scale, 1 - smoothstep(0.12, 1, u), 1 + 0.9 * easeOut(u));
    if (u >= 1) { finish(false); return; }
    raf = requestAnimationFrame(frameLanding);
  };

  const frame = (now) => {
    const t = now - t0;
    const bg = t < MOVE_START ? 1 : 1 - easeInOut(clamp01((t - MOVE_START) / (T_MOVE * 0.8)));
    ctx.clearRect(0, 0, w, h);
    if (bg > 0) { ctx.fillStyle = `rgba(0, 0, 0, ${bg})`; ctx.fillRect(0, 0, w, h); }

    if (t < WORD_START) drawCycle(t);
    else if (t < SWARM_START) drawWord(t);
    else if (t < MOVE_START) drawSwarm(ctx, t, cx, cy, 1, 1, 1);
    else {
      target ??= cloudTarget();
      const m = easeInOut(clamp01((t - MOVE_START) / T_MOVE));
      drawSwarm(ctx, t, lerp(cx, target.x, m), lerp(cy, target.y, m), lerp(1, target.scale, m), 1, 1);
    }

    if (t >= MOVE_START) showCloud();
    if (t >= MOVE_START + T_REVEAL_DELAY) showReveal();
    if (t >= MOVE_END) {
      // Aterriza: la capa negra ya es transparente; la galaxia sigue en el canvas de la nube
      if (!land()) { finish(false); return; }
      ctx.clearRect(0, 0, w, h);
      root.classList.add('is-out');
      root.style.pointerEvents = 'none';
      raf = requestAnimationFrame(frameLanding);
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  root.classList.add('is-live');
  raf = requestAnimationFrame(frame);
}
