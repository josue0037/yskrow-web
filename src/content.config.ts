// Colección del blog: un archivo .md por post en src/content/posts/.
// Las imágenes van en public/posts/<nombre-del-post>/.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Quién firma el post: la marca o yo (trabajos escolares y de equipo van a mi nombre). */
export const AUTHORS = ["yskrow", "yael"] as const;

export const PROJECTS = ["yskrow-web", "yskshop", "juego", "possys", "sistemas", "contenido", "otro"] as const;

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: z.object({
    /** Con título se muestra como artículo; sin título, como post corto tipo X. */
    title: z.string().optional(),
    /** Resumen para artículos largos (se muestra en el feed en lugar del texto completo). */
    summary: z.string().optional(),
    date: z.coerce.date(),
    lang: z.enum(["es", "en"]).default("es"),
    project: z.enum(PROJECTS).default("otro"),
    author: z.enum(AUTHORS).default("yskrow"),
    tags: z.array(z.string()).default([]),
    /** Imágenes del post. Se presentan en caracteres en el feed y como carrusel en el post. */
    media: z
      .array(z.object({ src: z.string().startsWith("/posts/"), alt: z.string().min(1) }))
      .default([]),
    /** Video opcional (mp4 ligero); se muestra en la página del post, antes de las imágenes. */
    video: z
      .object({
        src: z.string().startsWith("/posts/").endsWith(".mp4"),
        poster: z.string().startsWith("/posts/"),
        label: z.string().min(1),
      })
      .nullish(), // el panel /admin puede guardar null cuando no hay video
    links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
    /** Con qué IAs me apoyé (se muestra como etiqueta). */
    ai: z.array(z.string()).default([]),
    pinned: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
