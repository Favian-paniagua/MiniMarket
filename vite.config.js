import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// base "./": la carpeta dist funciona en cualquier hosting (GitHub Pages, Cloudflare, Netlify…).
// VitePWA: la app se instala en el celular con su ícono y abre sin internet.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",   // la versión nueva se aplica cuando la persona toca "Actualizar" (nunca a mitad de una venta)
      injectRegister: false,
      includeAssets: ["iconos/icon-32.png", "iconos/icon-64.png", "iconos/icon-180.png"],
      manifest: {
        id: "./",
        name: "Mi Caja · TU CASE STORE",
        short_name: "Mi Caja",
        description: "Ventas, inventario y cierre de caja de TU CASE STORE",
        lang: "es",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "portrait",
        // Pantalla de carga y barras del sistema oscuras, como la app en modo oscuro.
        // Si el celular está en modo claro, el index.html cambia las barras al color claro al abrir.
        background_color: "#121211",
        theme_color: "#121211",
        icons: [
          { src: "iconos/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "iconos/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "iconos/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  base: "./",
});
