# yskrow.com

Sitio personal y de servicios de **Josué Yael Serrano**: sistemas a la medida, sitios web e infraestructura de red. En español (`/`) e inglés (`/en/`).

**En vivo:** [yskrow.com](https://yskrow.com)

## Lo interesante

- **Nube de bits en 3D** (`src/scripts/bitcloud.js`): miles de glifos con three.js (`InstancedMesh`) que reaccionan al cursor y al clic. Cada pocos segundos se juntan y forman una figura en 3D (PC, servidor, contenedor, carpeta) que va ligada a una sección del sitio.
- **Figuras como líneas 3D** (`src/scripts/shapes.js`): cada figura es un conjunto de polilíneas que se muestrean en puntos; cada bit va a su punto con un resorte, así que se arma y se desarma sin saltos.
- **Hero conectado a la animación**: al armarse una figura cambia el mensaje y se resalta su botón; al dar clic en un botón, la nube arma esa figura y luego lleva a la sección.
- **Bilingüe** con el i18n de Astro, sitio 100 % estático y sin dependencias de CDN.
- Respeta `prefers-reduced-motion` y se adapta a móvil (la animación pasa a su propio bloque).

## Stack

Astro · three.js · TypeScript · CSS propio · simple-icons

## Correr en local

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # sitio estático en dist/
```

## Dónde se cambia cada cosa

- Textos (ES/EN): `src/i18n/ui.ts`
- Proyectos, servicios, formación y habilidades: `src/data/site.ts`
- Animación: el objeto `CONFIG` al inicio de `src/scripts/bitcloud.js`

---

*Personal and services website for Josué Yael Serrano, built with Astro and three.js. The hero is an interactive 3D cloud of glyphs that assembles into shapes tied to each section of the site.*
