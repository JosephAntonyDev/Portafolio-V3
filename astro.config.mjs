import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://josephantony.dev",
  devToolbar: { enabled: false },
  // Un HTML en caché no debe depender de una hoja que otro despliegue ya retiró.
  build: { inlineStylesheets: "always" },
  integrations: [sitemap()],
  trailingSlash: "always",
});
