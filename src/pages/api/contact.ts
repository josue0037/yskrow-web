import type { APIRoute } from "astro";
import { contactEmail } from "../../data/site";

export const prerender = false;

const MAX_BODY_BYTES = 12_000;
const MAX_MESSAGE_LENGTH = 4_000;

// Freno contra bots y abuso (cuida la cuota de Resend y tu bandeja).
// Los contadores viven en la memoria de cada instancia del servidor: no son exactos
// si Amplify levanta varias, pero cortan las ráfagas, que es lo que importa aquí.
const RATE_WINDOW_MS = 10 * 60_000; // ventana por IP
const RATE_MAX_PER_IP = 3;          // mensajes por IP en esa ventana
const DAILY_MAX = 50;               // tope diario por instancia (Resend gratis: ~100/día)
const MIN_FILL_MS = 3_000;          // nadie llena el formulario en menos de 3 s
const MAX_FORM_AGE_MS = 24 * 60 * 60_000;

const hitsByIp = new Map<string, number[]>();
let day = "";
let sentToday = 0;

/** Registra un intento y dice si la IP ya pasó su límite. */
function tooManyFromIp(ip: string, now: number): boolean {
  const recent = (hitsByIp.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  const limited = recent.length >= RATE_MAX_PER_IP;
  hitsByIp.set(ip, limited ? recent : [...recent, now]);
  if (hitsByIp.size > 5_000) {
    for (const [key, times] of hitsByIp) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hitsByIp.delete(key);
    }
  }
  return limited;
}

/** Cuenta un envío del día; false si ya se llegó al tope. */
function takeDailySlot(now: number): boolean {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) { day = today; sentToday = 0; }
  if (sentToday >= DAILY_MAX) return false;
  sentToday += 1;
  return true;
}

function clientIp(request: Request, fallback: () => string): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  try { return fallback(); } catch { return "unknown"; }
}

function response(status: number, ok: boolean, lang: string) {
  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  if (lang === "json") {
    return Response.json({ ok }, { status, headers });
  }

  const english = lang === "en";
  const title = ok ? (english ? "Message sent" : "Mensaje enviado") : (english ? "Could not send message" : "No se pudo enviar el mensaje");
  const description = ok
    ? (english ? "Thanks for writing. I’ll get back to you soon." : "Gracias por escribir. Te responderé pronto.")
    : (english ? "Try again or email me directly." : "Inténtalo de nuevo o escríbeme directamente.");
  const back = english ? "Back to the contact form" : "Volver al formulario de contacto";
  const home = english ? "/en/" : "/";
  const html = `<!doctype html><html lang="${english ? "en" : "es"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="margin:3rem auto;max-width:40rem;padding:0 1rem;font:16px/1.6 system-ui"><main><h1>${title}</h1><p>${description}</p><a href="${home}#contacto">${back}</a></main></body></html>`;

  return new Response(html, {
    status,
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}

export const POST: APIRoute = async (context) => {
  const { request } = context;
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return response(403, false, "json");

  const wantsJson = request.headers.get("accept")?.includes("application/json") ?? false;
  const contentType = request.headers.get("content-type") ?? "";
  const fallbackLang = wantsJson ? "json" : "es";
  if (!contentType.startsWith("application/x-www-form-urlencoded")) return response(415, false, fallbackLang);

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) return response(413, false, fallbackLang);

  const reader = request.body?.getReader();
  if (!reader) return response(400, false, fallbackLang);
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel();
      return response(413, false, fallbackLang);
    }
    chunks.push(value);
  }
  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const form = new URLSearchParams(new TextDecoder().decode(bodyBytes));

  const formLang = form.get("lang") === "en" ? "en" : "es";
  const outputLang = wantsJson ? "json" : formLang;
  if (form.get("website")) return response(200, true, outputLang);

  // Tiempo de llenado: lo pone el script del formulario al cargar la página.
  const now = Date.now();
  const startedAt = Number(form.get("started"));
  const elapsed = now - startedAt;
  if (!Number.isFinite(startedAt) || elapsed < MIN_FILL_MS || elapsed > MAX_FORM_AGE_MS) {
    return response(400, false, outputLang);
  }

  if (tooManyFromIp(clientIp(request, () => context.clientAddress) /* se lee solo si hace falta: Amplify no lo ofrece y lanzaría error */, now)) return response(429, false, outputLang);

  const name = form.get("name");
  const email = form.get("email");
  const message = form.get("message");
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
    return response(400, false, outputLang);
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanMessage = message.trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail);
  if (
    cleanName.length < 1 || cleanName.length > 100 || /[\r\n\x00-\x1f]/.test(cleanName) ||
    cleanEmail.length > 254 || !validEmail ||
    cleanMessage.length < 1 || cleanMessage.length > MAX_MESSAGE_LENGTH || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(cleanMessage)
  ) {
    return response(400, false, outputLang);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return response(503, false, outputLang);
  if (!takeDailySlot(now)) return response(503, false, outputLang);

  try {
    const resend = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `yskrow.com <${contactEmail}>`,
        to: [contactEmail],
        reply_to: cleanEmail,
        subject: `${formLang === "en" ? "Contact from yskrow.com" : "Contacto desde yskrow.com"} · ${cleanName}`,
        text: `${formLang === "en" ? "Name" : "Nombre"}: ${cleanName}\n${formLang === "en" ? "Email" : "Correo"}: ${cleanEmail}\n\n${cleanMessage}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!resend.ok) return response(502, false, outputLang);
    return response(200, true, outputLang);
  } catch {
    return response(502, false, outputLang);
  }
};
