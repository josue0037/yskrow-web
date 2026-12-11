/**
 * Carrusel horizontal para secciones (proyectos, lo último del blog).
 *
 * Marcado:
 *   <div data-slider>
 *     <ul data-slider-track> <li data-slide>…</li> … </ul>
 *     <button data-slider-prev> <button data-slider-next> <div data-slider-dots>
 *   </div>
 *
 * Se desliza con el dedo, la rueda o las flechas; los puntos se generan solos.
 * La primera vez que llegas a una diapositiva, su imagen pasa un momento por el skeleton de caracteres;
 * las siguientes veces se muestra directo, para que la transición no canse.
 * Sin JS queda una fila que se desliza con scroll normal.
 */
import { replaySkeleton } from "./glyphimage.js";

const FIRST_VISIT_REPLAY_MS = 420; // skeleton breve la primera vez que se llega a cada diapositiva

/** @param {HTMLElement} root */
function setupSlider(root) {
  const track = root.querySelector("[data-slider-track]");
  if (!(track instanceof HTMLElement)) return;
  const slides = [...track.querySelectorAll("[data-slide]")];
  if (slides.length < 2) return;
  const prev = root.querySelector("[data-slider-prev]");
  const next = root.querySelector("[data-slider-next]");
  const dotsBox = root.querySelector("[data-slider-dots]");
  const label = root.dataset.sliderLabel ?? "";

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slider-dot";
    dot.setAttribute("aria-label", `${label} ${i + 1} / ${slides.length}`);
    dot.addEventListener("click", () => go(i));
    dotsBox?.append(dot);
    return dot;
  });

  let index = -1;
  /** Imágenes que ya hicieron su transición de skeleton (no se repite). */
  const replayed = new WeakSet();

  /** Índice de la diapositiva más cercana al borde izquierdo del carrusel. */
  const nearest = () => {
    const left = track.scrollLeft;
    const maxLeft = track.scrollWidth - track.clientWidth - 2;
    if (left >= maxLeft) return slides.length - 1; // al final, la última cuenta como activa
    let best = 0;
    slides.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - left) < Math.abs(slides[best].offsetLeft - left)) best = i;
    });
    return best;
  };

  /** @param {number} i */
  const setActive = (i) => {
    if (i === index) return;
    index = i;
    dots.forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
    if (prev instanceof HTMLButtonElement) prev.disabled = i === 0;
    if (next instanceof HTMLButtonElement) next.disabled = i === slides.length - 1;
    slides[i].querySelectorAll("[data-glyph]").forEach((g) => {
      if (replayed.has(g)) return;
      replayed.add(g);
      replaySkeleton(/** @type {HTMLElement} */ (g), FIRST_VISIT_REPLAY_MS);
    });
  };

  /** @param {number} i */
  function go(i) {
    const target = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[target].offsetLeft, behavior: "smooth" });
  }

  let raf = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => setActive(nearest()));
  }, { passive: true });
  prev?.addEventListener("click", () => go(index - 1));
  next?.addEventListener("click", () => go(index + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  });

  // Estado inicial sin transición
  index = 0;
  slides[0].querySelectorAll("[data-glyph]").forEach((g) => replayed.add(g)); // la primera ya se vio al cargar
  dots[0]?.setAttribute("aria-current", "true");
  dots.slice(1).forEach((d) => d.setAttribute("aria-current", "false"));
  if (prev instanceof HTMLButtonElement) prev.disabled = true;
  root.classList.add("slider-ready");
}

export function initSliders() {
  document.querySelectorAll("[data-slider]:not(.slider-ready)").forEach((el) => setupSlider(/** @type {HTMLElement} */ (el)));
}
