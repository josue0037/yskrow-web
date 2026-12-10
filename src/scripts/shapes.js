// Figuras 3D que los caracteres de la nube dibujan de vez en cuando.
// Cada figura es un modelo de alambre: trazos en 3D (listas de puntos [x, y, z]) y puntos sueltos.
// Ejes: x a la derecha, y hacia arriba, z hacia quien mira.
// La figura se muestra girada (VIEW) para que se vean el frente, el costado derecho y la tapa,
// así se lee el volumen. Por eso las cajas omiten las 3 aristas de la esquina trasera-izquierda-inferior,
// que quedarían ocultas.

/** Ángulos de vista base: giro sobre Y (muestra el costado derecho) e inclinación (muestra la tapa). */
export const VIEW = { yaw: -0.6, pitch: 0.32 };

const seg = (a, b) => [a, b];

/** Caja de alambre sin las aristas ocultas. (x, y, z) = esquina trasera-izquierda-inferior. */
function box(x, y, z, w, h, d) {
  const X = x + w, Y = y + h, Z = z + d;
  return [
    [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], [x, y, Z]], // frente
    [[X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z]],             // costado derecho
    [[x, Y, Z], [x, Y, z], [X, Y, z]],                         // tapa (fondo)
  ];
}

/** Rectángulo sobre un plano de z fijo. */
const frontRect = (x, y, w, h, z) => [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [x, y, z]];

/**
 * Redondea las esquinas de un trazo plano: cada esquina interior se cambia por una curva de radio ~r.
 * `r` puede ser un número o una lista con un radio por punto.
 * `closed` indica que el último punto repite al primero (también se redondea esa esquina).
 */
function rounded(points, r, closed = false) {
  const radius = (i) => (Array.isArray(r) ? r[i] : r);
  const pts = closed ? points.slice(0, -1) : points;
  const n = pts.length;
  const out = [];
  const towards = (p, q, d) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    const k = Math.min(d, len / 2) / len;
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  };
  for (let i = 0; i < n; i++) {
    const isEnd = !closed && (i === 0 || i === n - 1);
    if (isEnd) { out.push(pts[i]); continue; }
    const P = pts[i], A = pts[(i - 1 + n) % n], B = pts[(i + 1) % n];
    const p1 = towards(P, A, radius(i)), p2 = towards(P, B, radius(i));
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {   // curva cuadrática con control en la esquina
      const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      out.push([0, 1, 2].map(j => a * p1[j] + b * P[j] + c * p2[j]));
    }
  }
  if (closed) out.push(out[0]);
  return out;
}

/** Computadora: monitor con grosor y código en pantalla, base y teclado sobre la mesa. */
function pc() {
  const mz = 0, md = 0.45;                       // monitor: z trasera y grosor
  const front = mz + md;
  const code = [[-2.4, 2.2, 1.7], [-2.0, 1.6, 2.5], [-2.0, 1.0, 1.4], [-2.4, 0.4, 2.1], [-2.0, -0.2, 0.9]]
    .map(([x, y, w]) => seg([x, y, front], [x + w, y, front]));
  const keyRows = [2.1, 2.6, 3.1].map(z => seg([-3.0, -3.55, z], [3.0, -3.55, z]));
  return {
    name: 'pc',
    paths: [
      ...box(-3.6, -1.3, mz, 7.2, 4.7, md),          // monitor
      frontRect(-3.1, -0.85, 6.2, 3.85, front),       // pantalla
      ...code,
      seg([-0.3, -1.3, 0.2], [-0.3, -2.6, 0.2]), seg([0.3, -1.3, 0.2], [0.3, -2.6, 0.2]), // cuello
      ...box(-1.6, -2.75, -0.6, 3.2, 0.15, 1.6),      // base
      ...box(-3.4, -3.75, 1.6, 6.8, 0.2, 2.0),        // teclado
      ...keyRows,
    ],
    dots: [[1.2, -0.2, front], [1.45, -0.2, front]], // cursor
  };
}

/**
 * Servidor: tres unidades apiladas con separación (como el ícono clásico).
 * Cada una tiene frente redondeado, dos ranuras a la izquierda y tres luces a la derecha.
 */
function server() {
  const W = 6, H = 1.6, D = 3.2, gap = 0.75, R = 0.4;
  const x0 = -W / 2, X = x0 + W, z0 = -D / 2, fz = z0 + D;
  const total = 3 * H + 2 * gap;
  const paths = [];
  const dots = [];
  for (let i = 0; i < 3; i++) {
    const y = -total / 2 + i * (H + gap), Y = y + H;
    const top = i === 2;   // solo la unidad de arriba deja ver su tapa
    // Frente redondeado
    paths.push(rounded([[x0, y, fz], [x0, Y, fz], [X, Y, fz], [X, y, fz], [x0, y, fz]], R, true));
    // Costado derecho (profundidad)
    paths.push(rounded([[X, y + R, fz], [X, y + R * 0.4, z0], [X, Y - R * 0.4, z0], [X, Y - R, fz]], R * 0.6));
    if (top) paths.push(rounded([[x0 + R, Y, fz], [x0 + R * 0.4, Y, z0], [X - R * 0.4, Y, z0], [X - R, Y, fz]], R * 0.6));
    // Dos ranuras y tres luces
    const cy = y + H / 2;
    paths.push(seg([x0 + 0.95, cy + 0.25, fz], [x0 + 2.2, cy + 0.25, fz]));
    paths.push(seg([x0 + 0.95, cy - 0.25, fz], [x0 + 2.2, cy - 0.25, fz]));
    for (const lx of [X - 2.2, X - 1.6, X - 1.0]) dots.push([lx, cy, fz]);
  }
  return { name: 'server', paths, dots, spacing: 0.28, view: { yaw: -0.5, pitch: 0.3 } };
}

/** Contenedor de carga: caja larga con láminas corrugadas y puertas en el extremo derecho. */
function container() {
  const W = 7.2, H = 3.2, D = 3.2, x0 = -W / 2, y0 = -H / 2, z0 = -D / 2;
  const fz = z0 + D, rx = x0 + W, midZ = z0 + D / 2;
  const paths = [...box(x0, y0, z0, W, H, D)];
  for (let x = x0 + 0.6; x < rx - 0.3; x += 0.6) paths.push(seg([x, y0 + 0.2, fz], [x, y0 + H - 0.2, fz]));
  paths.push(seg([rx, y0, midZ], [rx, y0 + H, midZ]));                     // separación de las puertas
  for (const z of [z0 + 0.55, midZ - 0.5, midZ + 0.5, fz - 0.55]) {         // barras de cierre
    paths.push(seg([rx, y0 + 0.3, z], [rx, y0 + H - 0.3, z]));
  }
  return { name: 'container', paths, dots: [], size: 0.78 };
}

/**
 * Carpeta (como el ícono clásico): el frente lleva la pestaña arriba a la izquierda,
 * detrás asoma el respaldo y en el hueco de la pestaña se ve una hoja.
 */
function folder() {
  const x0 = -4, X = 4, b = -2.6;          // ancho y base
  const backTop = 2.8, tabTop = 2.3, frontTop = 0.9;
  const zb = 0, zp = 0.3, zf = 0.6;        // respaldo, hoja, frente
  const R = 0.35;
  const paths = [
    // Respaldo: solo la parte que asoma (arriba y a la derecha del frente)
    rounded([[x0 + 0.3, tabTop, zb], [x0 + 0.3, backTop, zb], [X, backTop, zb], [X, b + 0.4, zb]], R),
    // Hoja, visible en el hueco que deja el escalón de la pestaña
    rounded([[x0 + 3.0, frontTop, zp], [x0 + 3.0, 2.15, zp], [X - 0.6, 2.15, zp], [X - 0.6, frontTop, zp]], 0.2),
    seg([x0 + 3.5, 1.6, zp], [X - 1.4, 1.6, zp]),   // renglón de la hoja
    // Frente con pestaña: sube a la izquierda, baja en diagonal y sigue más bajo
    rounded([
      [x0, b, zf], [x0, tabTop, zf], [x0 + 2.3, tabTop, zf], [x0 + 3.0, frontTop, zf],
      [X - 0.15, frontTop, zf], [X - 0.15, b, zf], [x0, b, zf],
    ], R, true),
    // Grosor del doblez abajo a la derecha (une respaldo y frente)
    rounded([[X - 0.15, b + 0.05, zf], [X + 0.05, b + 0.1, zf / 2], [X, b + 0.4, zb]], 0.2),
    seg([x0 + 0.4, b + 0.02, zf / 2], [X - 0.4, b + 0.02, zf / 2]),
  ];
  return { name: 'folder', paths, dots: [], size: 0.72, spacing: 0.24, view: { yaw: -0.38, pitch: 0.14 } };
}

export const SHAPES = [pc(), server(), container(), folder()];

/** Gira un punto con los ángulos de vista y devuelve [x, y, z] relativo a la cámara (z hacia ella). */
export function viewRotate(x, y, z, yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
}

/**
 * Convierte una figura en puntos 3D separados ~`spacing` entre sí, centrada en 0.
 * La escala se calcula con la figura ya girada (su `view`, o VIEW), para que quepa en `height` × `maxWidth`.
 * Devuelve [{ x, y, z }] en unidades de escena, sin girar.
 */
export function sampleShape(shape, { spacing: baseSpacing, height, maxWidth }) {
  const spacing = shape.spacing ?? baseSpacing;   // una figura puede pedir más densidad
  const all = [...shape.paths.flat(), ...shape.dots];
  const view = shape.view ?? VIEW;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  let pMinX = Infinity, pMaxX = -Infinity, pMinY = Infinity, pMaxY = -Infinity;
  for (const p of all) {
    for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], p[i]); max[i] = Math.max(max[i], p[i]); }
    const [px, py] = viewRotate(p[0], p[1], p[2], view.yaw, view.pitch);
    pMinX = Math.min(pMinX, px); pMaxX = Math.max(pMaxX, px);
    pMinY = Math.min(pMinY, py); pMaxY = Math.max(pMaxY, py);
  }
  const size = shape.size ?? 1;   // algunas figuras se ven mejor un poco más chicas
  const scale = size * Math.min(height / (pMaxY - pMinY), maxWidth / (pMaxX - pMinX));
  const center = min.map((m, i) => (m + max[i]) / 2);
  const out = [];
  const push = (p) => out.push({ x: (p[0] - center[0]) * scale, y: (p[1] - center[1]) * scale, z: (p[2] - center[2]) * scale });
  const step = spacing / scale;   // separación medida ya en unidades de escena

  for (const path of shape.paths) {
    let carry = 0;
    push(path[0]);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      let d = step - carry;
      while (d <= len) {
        const k = d / len;
        push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
        d += step;
      }
      carry = len - (d - step);
    }
  }
  for (const p of shape.dots) push(p);

  // Quita puntos casi encimados en pantalla (esquinas, cruces y aristas que se alinean al girar)
  const minSq = (spacing * 0.55) ** 2;
  const kept = [], seen = [];
  for (const p of out) {
    const [px, py] = viewRotate(p.x, p.y, p.z, view.yaw, view.pitch);
    if (!seen.some(([qx, qy]) => (qx - px) ** 2 + (qy - py) ** 2 < minSq)) {
      seen.push([px, py]);
      kept.push(p);
    }
  }
  return kept;
}
