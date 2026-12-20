import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages sayfayı /bpr103-odev2-web-260053001/ altında sunduğu için yollar göreli olmalı.
  base: "./",
  build: {
    outDir: "docs",
  },
});
