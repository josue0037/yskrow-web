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
 * Las tarjetas que solo se asoman tienen su imagen cubierta por el skeleton de caracteres. La foto se
 * revela cuando la tarjeta entra completa y ya no se vuelve a cubrir, para que la transición no canse.
 * Sin JS queda una fila que se desliza con scroll normal.
 */
import { coverImage } from "./glyphimage.js";

const REVEAL_AT = 0.92; // fracción visible de la tarjeta desde la que se revela su foto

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
  /** Tarjetas que siguen cubiertas → funciones que revelan sus imágenes. */
  const covered = new Map();

  /** Qué fracción de la tarjeta (0..1) cabe en la ventana del carrusel. */
  const visibleShare = (slide) => {
    const start = Math.max(slide.offsetLeft, track.scrollLeft);
    const end = Math.min(slide.offsetLeft + slide.offsetWidth, track.scrollLeft + track.clientWidth);
    return Math.max(0, end - start) / (slide.offsetWidth || 1);
  };

  const revealVisible = () => {
    for (const [slide, reveals] of [...covered]) {
      if (visibleShare(slide) < REVEAL_AT) continue;
      covered.delete(slide);
      reveals.forEach((reveal) => reveal());
    }
  };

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
  };

  /** @param {number} i */
  function go(i) {
    const target = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[target].offsetLeft, behavior: "smooth" });
  }

  let raf = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { setActive(nearest()); revealVisible(); });
  }, { passive: true });
  prev?.addEventListener("click", () => go(index - 1));
  next?.addEventListener("click", () => go(index + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  });

  // Estado inicial: las que ya caben completas se ven normal; el resto queda cubierto
  index = 0;
  slides.forEach((slide) => {
    if (visibleShare(slide) >= REVEAL_AT) return;
    covered.set(slide, [...slide.querySelectorAll("[data-glyph]")].map((g) => coverImage(/** @type {HTMLElement} */ (g))));
  });
  new ResizeObserver(revealVisible).observe(track); // al girar el teléfono o ensanchar la ventana caben más
  dots[0]?.setAttribute("aria-current", "true");
  dots.slice(1).forEach((d) => d.setAttribute("aria-current", "false"));
  if (prev instanceof HTMLButtonElement) prev.disabled = true;
  root.classList.add("slider-ready");
}

export function initSliders() {
  document.querySelectorAll("[data-slider]:not(.slider-ready)").forEach((el) => setupSlider(/** @type {HTMLElement} */ (el)));
}
