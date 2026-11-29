import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { seoPrerender } from "./vite-plugins/seoPrerender";

const alias = { "@": path.resolve(__dirname, "./src") };

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), seoPrerender(alias)],
  build: {
    rollupOptions: {
      output: {
        // Librerías base en paquetes propios: cambian poco, así el navegador
        // las mantiene en caché entre publicaciones de la tienda.
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-query": ["@tanstack/react-query"],
        },
      },
    },
  },
  resolve: {
    alias,
  },
});
