import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env vars for this mode (so we can inject non-VITE_ vars into the client if desired)
  const env = loadEnv(mode, process.cwd());

  return {
    server: {
      host: "::",
      port: 8080,
      // Development-only proxy: forward local /api requests to the backend to avoid CORS during dev.
      // This does NOT affect production builds.
      proxy: {
        "/api": {
          target: "https://finsync-ai-backend.onrender.com",
          changeOrigin: true,
          secure: true,
        },
      },
    },

    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),

    // No API env vars are injected by default — the app calls the backend AI endpoint.

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
