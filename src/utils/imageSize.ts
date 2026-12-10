// Lee el ancho y alto de una imagen de public/ en el build, sin dependencias.
// Soporta WebP (VP8, VP8L, VP8X), PNG y JPEG; si no la reconoce devuelve null.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface Size { width: number; height: number }

const webp = (b: Buffer): Size | null => {
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (chunk === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (chunk === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  return null;
};

const jpeg = (b: Buffer): Size | null => {
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
};

/** Tamaño de una imagen servida desde public/ (ruta como "/posts/x/1.webp"). */
export function imageSize(publicPath: string): Size | null {
  try {
    const b = readFileSync(join(process.cwd(), "public", publicPath));
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return webp(b);
    if (b.toString("ascii", 1, 4) === "PNG") return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    if (b[0] === 0xff && b[1] === 0xd8) return jpeg(b);
  } catch (error) {
    console.warn(`[imageSize] no se pudo leer ${publicPath}:`, error);
  }
  return null;
}
