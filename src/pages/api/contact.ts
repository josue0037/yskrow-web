import type { APIRoute } from "astro";
import { contactEmail } from "../../data/site";

export const prerender = false;

const MAX_BODY_BYTES = 12_000;
const MAX_MESSAGE_LENGTH = 4_000;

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

export const POST: APIRoute = async ({ request }) => {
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
