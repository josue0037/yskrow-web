// Genera el CV en PDF (formato Harvard, sin foto) desde las páginas /cv/harvard/ ya construidas.
// Uso: pnpm cv:pdf  →  public/cv/josue-yael-serrano-cano-cv-{es,en}.pdf
// Usa Chrome o Edge en modo headless; no necesita dependencias extra.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const BROWSERS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) {
  console.error("No encontré Chrome ni Edge. Define CHROME_PATH con la ruta del navegador.");
  process.exit(1);
}

const outDir = resolve("public/cv");
mkdirSync(outDir, { recursive: true });

const pages = [
  { lang: "es", html: "dist/cv/harvard/index.html" },
  { lang: "en", html: "dist/en/cv/harvard/index.html" },
];

for (const { lang, html } of pages) {
  const input = resolve(html);
  if (!existsSync(input)) {
    console.error(`Falta ${html}. Corre primero "pnpm build".`);
    process.exit(1);
  }
  const output = resolve(outDir, `josue-yael-serrano-cano-cv-${lang}.pdf`);
  execFileSync(browser, [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    `--print-to-pdf=${output}`,
    pathToFileURL(input).href,
  ], { stdio: "ignore" });
  console.log(`${output} (${Math.round(statSync(output).size / 1024)} KB)`);
}
