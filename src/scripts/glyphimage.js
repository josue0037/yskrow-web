/**
 * Imágenes con los caracteres de la nube de bits.
 *
 *   data-glyph="settle" (por defecto): los caracteres son el *skeleton* mientras la foto descarga;
 *     en cuanto está lista, aparece la foto con un fundido corto. Si ya estaba en caché, se ve
 *     directo, sin animación.
 *   data-glyph="static": la foto dibujada en caracteres (cada celda elige el carácter cuya
 *     "tinta" se parece al brillo de la imagen), sin animación.
 *
 * Marcado (ver src/components/GlyphImage.astro):
 *   <figure data-glyph="settle|static"> <img src alt> <canvas aria-hidden> </figure>
 * Sin JS, o si algo falla, se ve la <img> normal.
 */

const CONFIG = {
  cellW: 7,             // ancho de celda en px CSS
  cellH: 11,            // alto de celda en px CSS
  fontScale: 1.08,      // tamaño de letra respecto a la celda
  // Skeleton
  skeletonTickMs: 110,  // cada cuánto cambian algunos caracteres
  skeletonSwap: 0.06,   // fracción de celdas que cambian por tick
  skeletonAlpha: [0.07, 0.2], // opacidad mínima y máxima de cada carácter
  sweepMs: 1700,        // duración de un barrido de luz de lado a lado
  sweepWidth: 0.22,     // ancho del barrido (fracción del ancho)
  sweepBoost: 0.3,      // opacidad extra dentro del barrido
  // Foto en caracteres (static)
  minInk: 0.06,         // debajo de este brillo la celda solo lleva un punto tenue
  dotAlpha: 0.16,
  gamma: 0.85,          // < 1 aclara los medios tonos
  lightAbove: 0.55,     // brillo promedio desde el que la imagen se trata como clara
  lightInk: "#1c1c1c",
  maxDpr: 2,
};

// Los mismos caracteres que la nube (bitcloud.js)
const GLYPHS = "01" + "23456789" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ" + "#$%&*+-=/\\<>?!@{}[]();:~^|" + ".";
const FONT_FAMILY = '"Azeret Mono Variable", "Azeret Mono", Consolas, monospace';

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ajusta el canvas al tamaño de la figura y devuelve la cuadrícula, o null si aún no tiene tamaño. */
function fitCanvas(root, canvas, ctx) {
  const rect = root.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = `700 ${Math.round(CONFIG.cellH * CONFIG.fontScale * 0.82)}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  return { width: rect.width, height: rect.height };
}

/* ---------- Skeleton mientras carga ---------- */

function startSkeleton(root, canvas, ctx) {
  const ink = getComputedStyle(root).getPropertyValue("--glyph-ink").trim() || "#f4f4f7";
  const [aMin, aMax] = CONFIG.skeletonAlpha;
  let grid = null;
  let raf = 0;
  let lastTick = 0;
  let visible = false;

  const build = () => {
    const box = fitCanvas(root, canvas, ctx);
    if (!box) return;
    const cols = Math.max(8, Math.floor(box.width / CONFIG.cellW));
    const rows = Math.max(6, Math.floor(box.height / CONFIG.cellH));
    const n = cols * rows;
    grid = {
      cols, rows,
      offX: (box.width - cols * CONFIG.cellW) / 2,
      offY: (box.height - rows * CONFIG.cellH) / 2,
      chars: Array.from({ length: n }, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]),
      alpha: Float32Array.from({ length: n }, () => aMin + Math.random() * (aMax - aMin)),
    };
  };

  const draw = (now) => {
    if (!grid) return;
    const { cols, rows, offX, offY, chars, alpha } = grid;
    if (now - lastTick > CONFIG.skeletonTickMs) {
      lastTick = now;
      const swaps = Math.ceil(chars.length * CONFIG.skeletonSwap);
      for (let k = 0; k < swaps; k++) {
        const i = (Math.random() * chars.length) | 0;
        chars[i] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
    }
    // Barrido de luz en diagonal, como un skeleton normal
    const sweep = reduceMotion ? -1 : ((now % CONFIG.sweepMs) / CONFIG.sweepMs) * (1 + 2 * CONFIG.sweepWidth) - CONFIG.sweepWidth;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const pos = (c / cols) * 0.8 + (r / rows) * 0.2;
        const d = Math.abs(pos - sweep) / CONFIG.sweepWidth;
        const boost = d < 1 ? (1 - d) * (1 - d) * CONFIG.sweepBoost : 0;
        ctx.globalAlpha = alpha[i] + boost;
        ctx.fillText(chars[i], offX + c * CONFIG.cellW + CONFIG.cellW / 2, offY + r * CONFIG.cellH + CONFIG.cellH / 2);
      }
    }
    ctx.globalAlpha = 1;
  };

  const loop = (now) => {
    draw(now);
    raf = visible && !reduceMotion ? requestAnimationFrame(loop) : 0;
  };

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible && !raf) {
      if (!grid) build();
      raf = requestAnimationFrame(loop);
    }
  });
  io.observe(root);

  const ro = new ResizeObserver(() => { if (grid) build(); });
  ro.observe(root);

  return () => {
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(raf);
    raf = 0;
    visible = false;
  };
}

function setupSettle(root, img, canvas, ctx) {
  if (root.hasAttribute("data-covered")) return; // la controla un carrusel (coverImage)
  // Ya descargada (caché o terminó mientras cargaba la fuente): se ve la foto directo
  if (img.complete && img.naturalWidth) {
    if (root.classList.contains("is-loading")) {
      root.classList.remove("is-loading");
      root.classList.add("is-loaded");
    }
    return;
  }

  root.classList.add("is-loading");
  const stop = startSkeleton(root, canvas, ctx);

  const done = (ok) => {
    stop();
    if (root.hasAttribute("data-covered")) return; // un carrusel la cubrió mientras descargaba
    root.classList.remove("is-loading");
    if (ok) root.classList.add("is-loaded");
  };
  img.addEventListener("load", () => done(true), { once: true });
  img.addEventListener("error", () => {
    console.warn("No cargó la imagen.", img.currentSrc || img.src);
    done(false);
  }, { once: true });
}

/* ---------- Foto en caracteres (static) ---------- */

/** Mide cuánta "tinta" deja cada carácter y devuelve una rampa ordenada de menos a más. */
function buildRamp() {
  const size = 32;
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [...GLYPHS].map((ch, i) => ({ ch, ink: i / GLYPHS.length }));
  ctx.font = `700 ${size * 0.9}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const measured = [...new Set(GLYPHS)].map((ch) => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#fff";
    ctx.fillText(ch, size / 2, size / 2);
    const data = ctx.getImageData(0, 0, size, size).data;
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) sum += data[i];
    return { ch, ink: sum / (255 * size * size) };
  });
  const max = Math.max(...measured.map((g) => g.ink)) || 1;
  return measured.map((g) => ({ ch: g.ch, ink: g.ink / max })).sort((a, b) => a.ink - b.ink);
}

let ramp = null;
function glyphFor(level) {
  ramp ??= buildRamp();
  let lo = 0, hi = ramp.length - 1;   // búsqueda binaria del carácter con tinta más parecida
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ramp[mid].ink < level) lo = mid + 1; else hi = mid;
  }
  return ramp[lo].ch;
}

/** Brillo por celda (0..1) a partir de la imagen, recortada tipo "cover". */
function sampleImage(img, cols, rows) {
  const c = document.createElement("canvas");
  c.width = cols; c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Sin contexto 2D");
  const boxRatio = (cols * CONFIG.cellW) / (rows * CONFIG.cellH);
  const imgRatio = img.naturalWidth / img.naturalHeight;
  let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
  if (imgRatio > boxRatio) { sw = sh * boxRatio; sx = (img.naturalWidth - sw) / 2; }
  else { sh = sw / boxRatio; sy = (img.naturalHeight - sh) * 0.3; }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const data = ctx.getImageData(0, 0, cols, rows).data;
  return Float32Array.from({ length: cols * rows }, (_, i) => {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3] / 255;
    return Math.pow(((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * a, CONFIG.gamma);
  });
}

function drawStatic(root, img, canvas, ctx) {
  const box = fitCanvas(root, canvas, ctx);
  if (!box) return;
  const cols = Math.max(8, Math.floor(box.width / CONFIG.cellW));
  const rows = Math.max(6, Math.floor(box.height / CONFIG.cellH));
  const raw = sampleImage(img, cols, rows);
  const light = raw.reduce((s, v) => s + v, 0) / raw.length > CONFIG.lightAbove;
  root.classList.toggle("is-light", light);
  const inverted = light ? raw.map((v) => 1 - v) : raw;
  let min = 1, max = 0;
  for (const v of inverted) { if (v < min) min = v; if (v > max) max = v; }
  const span = max - min || 1;
  const offX = (box.width - cols * CONFIG.cellW) / 2, offY = (box.height - rows * CONFIG.cellH) / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = light ? CONFIG.lightInk : getComputedStyle(root).getPropertyValue("--glyph-ink").trim() || "#f4f4f7";
  for (let i = 0; i < inverted.length; i++) {
    const v = (inverted[i] - min) / span;
    ctx.globalAlpha = v < CONFIG.minInk ? CONFIG.dotAlpha : 0.25 + v * 0.75;
    const ch = v < CONFIG.minInk ? "." : glyphFor(v);
    ctx.fillText(ch, offX + (i % cols) * CONFIG.cellW + CONFIG.cellW / 2, offY + Math.floor(i / cols) * CONFIG.cellH + CONFIG.cellH / 2);
  }
  ctx.globalAlpha = 1;
  root.classList.add("is-drawn");
}

function setupStatic(root, img, canvas, ctx) {
  const render = () => {
    try {
      drawStatic(root, img, canvas, ctx);
    } catch (err) {
      root.classList.remove("is-drawn");   // imagen de otro dominio o sin canvas: queda la foto
      console.warn("No se pudo dibujar la imagen en caracteres.", err);
    }
  };
  const ready = img.complete && img.naturalWidth ? Promise.resolve() : img.decode();
  ready.then(() => {
    render();
    let t = 0;
    new ResizeObserver(() => { window.clearTimeout(t); t = window.setTimeout(render, 150); }).observe(root);
  }).catch((err) => console.warn("No cargó la imagen.", err));
}

/* ---------- Arranque ---------- */

function setup(root) {
  const img = root.querySelector("img");
  const canvas = root.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!img || !canvas || !ctx) return;
  if (root.dataset.glyph === "static") setupStatic(root, img, canvas, ctx);
  else setupSettle(root, img, canvas, ctx);
}

export function initGlyphImages(scope = document) {
  const roots = scope.querySelectorAll("[data-glyph]:not([data-glyph-ready])");
  if (!roots.length) return;
  roots.forEach((root) => {
    root.setAttribute("data-glyph-ready", "");
    // Oculta la foto a medio descargar desde ya; el skeleton aparece cuando cargue la fuente
    const img = root.querySelector("img");
    if (root.dataset.glyph !== "static" && img && !(img.complete && img.naturalWidth)) root.classList.add("is-loading");
  });
  // Espera la fuente mono para que los caracteres salgan con la tipografía correcta
  const start = () => roots.forEach(setup);
  document.fonts.load(`700 12px ${FONT_FAMILY}`).then(start, start);
}

/* ---------- Revelación en carrusel ---------- */

const REVEAL_MS = 260; // skeleton que aún se ve al llegar la tarjeta, antes del fundido a la foto

/**
 * Deja la imagen cubierta por caracteres hasta que se llame a la función que devuelve.
 * Con "reducir movimiento" (o en imágenes "static") no cubre nada.
 * @param {HTMLElement} root  <figure data-glyph>
 * @returns {() => void} revela la foto; si todavía descarga, espera a que esté lista
 */
export function coverImage(root) {
  const img = root.querySelector("img");
  const canvas = root.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (reduceMotion || root.dataset.glyph === "static" || !img || !canvas || !ctx) return () => {};

  root.setAttribute("data-covered", ""); // setupSettle ya no la toca: aquí se controla
  root.classList.remove("is-loaded");
  root.classList.add("is-loading");
  const stop = startSkeleton(root, canvas, ctx);

  const show = () => {
    stop();
    root.classList.remove("is-loading");
    root.classList.add("is-loaded");
  };
  return () => window.setTimeout(() => {
    if (img.complete) { show(); return; }
    img.addEventListener("load", show, { once: true });
    img.addEventListener("error", () => {
      console.warn("No cargó la imagen.", img.currentSrc || img.src);
      show();
    }, { once: true });
  }, REVEAL_MS);
}
