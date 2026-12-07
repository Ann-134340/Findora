import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Listen on both IPv4 (127.0.0.1) and IPv6 (::1) so every browser
    // resolves "localhost" successfully
    host: true,
    // Always use 5173 so browser bookmarks/tabs stay valid across restarts
    strictPort: true,
  },
});
