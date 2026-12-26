import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    // a fonte entra em base64 no CSS: o jogo é distribuído em arquivo único e offline
    assetsInlineLimit: (file) => (file.endsWith(".woff2") ? true : undefined),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
