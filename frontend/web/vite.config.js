import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The browser calls /api/... on the Vite server; Vite forwards it to FastAPI.
// This avoids CORS entirely in development (no backend change needed).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
