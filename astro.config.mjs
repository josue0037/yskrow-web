import { defineConfig } from "astro/config";
import amplify from "@aws-amplifygen3/adapter-astro";

export default defineConfig({
  site: "https://yskrow.com",
  // Sitio estático; solo /api/contact corre en el servidor de Amplify (prerender = false)
  output: "static",
  adapter: amplify(),
  trailingSlash: "ignore",
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: false },
  },
});
