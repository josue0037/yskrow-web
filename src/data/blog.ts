import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "../i18n/ui";

export type Post = CollectionEntry<"posts">;
export type Project = Post["data"]["project"];

export const projectLabels: Record<Project, Record<Lang, string>> = {
  "yskrow-web": { es: "yskrow web", en: "yskrow web" },
  yskshop: { es: "yskshop", en: "yskshop" },
  juego: { es: "WORK'NT", en: "WORK'NT" },
  possys: { es: "POSSYS", en: "POSSYS" },
  sistemas: { es: "Sistemas", en: "Systems" },
  contenido: { es: "Contenido", en: "Content" },
  otro: { es: "Otro", en: "Other" },
};

/** Posts publicados: fijados primero, luego del más nuevo al más viejo. */
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection("posts", ({ data }) => !data.draft);
  return all.toSorted((a, b) => Number(b.data.pinned) - Number(a.data.pinned) || b.data.date.getTime() - a.data.date.getTime());
}

/** Proyectos que tienen al menos un post, en el orden en que aparecen. */
export function usedProjects(posts: readonly Post[]): Project[] {
  return [...new Set(posts.map((p) => p.data.project))];
}

export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

/** Primer párrafo del post, para descripciones y tarjetas. */
export function excerpt(post: Post, max = 160): string {
  const text = (post.data.summary ?? post.body ?? "").trim().split(/\n\s*\n/)[0].replace(/\s+/g, " ");
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
