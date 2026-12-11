# yskrow.com

Sitio personal y de servicios de **Josué Yael Serrano**: sistemas a la medida, sitios web e infraestructura de red. En español (`/`) e inglés (`/en/`).

**En vivo:** [yskrow.com](https://yskrow.com)

## Lo interesante

- **Nube de bits en 3D** (`src/scripts/bitcloud.js`): miles de glifos con three.js (`InstancedMesh`) que reaccionan al cursor y al clic. Cada pocos segundos se juntan y forman una figura en 3D (PC, servidor, contenedor, carpeta) que va ligada a una sección del sitio.
- **Figuras como líneas 3D** (`src/scripts/shapes.js`): cada figura es un conjunto de polilíneas que se muestrean en puntos; cada bit va a su punto con un resorte, así que se arma y se desarma sin saltos.
- **Hero conectado a la animación**: al armarse una figura cambia el mensaje y se resalta su botón; al dar clic en un botón, la nube arma esa figura y luego lleva a la sección.
- **Bilingüe** con el i18n de Astro; el sitio es estático y solo el endpoint de contacto (`/api/contact`) corre en el servidor de Amplify.
- Respeta `prefers-reduced-motion` y se adapta a móvil (la animación pasa a su propio bloque).

## Stack

Astro · three.js · TypeScript · CSS propio · simple-icons

## Correr en local

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # páginas estáticas + endpoint de contacto para Amplify
```

## Formulario de contacto

El formulario envía los mensajes desde el endpoint de Astro a Resend. Para habilitarlo en AWS Amplify:

1. Verifica `yskrow.com` en Resend para poder enviar desde `contacto@yskrow.com`.
2. Agrega `RESEND_API_KEY` como variable secreta en el entorno de Amplify que despliegas.
3. Vuelve a desplegar ese entorno para que el endpoint reciba la clave.

La clave solo se lee en el servidor y no debe llevar el prefijo `PUBLIC_` ni guardarse en el repositorio.

## Dónde se cambia cada cosa

- Textos (ES/EN): `src/i18n/ui.ts`
- Proyectos, servicios, formación y habilidades: `src/data/site.ts`
- Animación: el objeto `CONFIG` al inicio de `src/scripts/bitcloud.js`

---

*Personal and services website for Josué Yael Serrano, built with Astro and three.js. The hero is an interactive 3D cloud of glyphs that assembles into shapes tied to each section of the site.*

## Publicar en el blog

1. Crea un archivo en `src/content/posts/`, por ejemplo `avance-juego.md`. El nombre del archivo es la dirección: `/blog/avance-juego/`.
2. Si lleva imágenes, ponlas en `public/posts/avance-juego/`.
3. Escribe el post:

```md
---
date: 2026-12-20T18:00:00-06:00
project: juego          # yskrow-web, yskshop, juego, possys, sistemas, contenido u otro
tags: ["Unity", "C#"]
ai: ["Claude"]          # opcional: con qué IA te apoyaste
media:                  # opcional: hasta 4 se ven en el feed, todas en el carrusel
  - src: /posts/avance-juego/captura-1.webp
    alt: "Descripción de lo que se ve"
links:                  # opcional
  - label: "Video en YouTube"
    href: "https://youtube.com/..."
# title: "Título"       # opcional: con título se muestra como artículo
# summary: "Resumen"    # opcional: lo que se ve en el feed si es artículo
# pinned: true          # opcional: fijado arriba
# draft: true           # opcional: no se publica
---

El texto del post. Corto como en X, o largo como un artículo.
```

4. `pnpm build` y envía los cambios a la rama conectada con Amplify para desplegar el post.

Las imágenes se presentan con caracteres (como la nube del inicio): mientras la foto descarga se ve un skeleton de caracteres y, en cuanto está lista, aparece la foto con un fundido corto. Si la foto ya estaba en caché se ve directo.
