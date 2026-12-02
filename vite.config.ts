import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In development the same API that runs in production is mounted inside Vite.
function keepupApi(): Plugin {
  return {
    name: "keepup-api",
    apply: "serve",
    async configureServer(server) {
      // @ts-ignore - plain JS module
      const { handleApiRequest } = await import("./server/api.mjs");
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith("/api/")) void handleApiRequest(req, res);
        else next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), keepupApi()],
});
