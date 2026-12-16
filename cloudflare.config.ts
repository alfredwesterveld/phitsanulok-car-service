import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "phitsanulok-car-service",
    compatibilityDate: "2026-12-16",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
