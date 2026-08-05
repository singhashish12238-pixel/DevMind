import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      // Use "@/components/..." instead of "../../components/..."
      "@": resolve(__dirname, "./src"),
    },
  },

  server: {
    port: 5173,
    proxy: {
      // All /api/* calls are forwarded to the FastAPI backend
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false,
      },
    },
  },

  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        // Split large vendor bundles for faster loads
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          flow: ["reactflow", "dagre"],
          ui: ["lucide-react", "recharts"],
          query: ["@tanstack/react-query", "axios", "zustand"],
        },
      },
    },
  },
});