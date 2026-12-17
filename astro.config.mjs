import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://josephantony.dev",
  devToolbar: { enabled: false },
  integrations: [sitemap()],
  trailingSlash: "always",
});
