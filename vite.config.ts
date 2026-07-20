import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" so the built app works when served from a GitHub Pages
// project path (https://<user>.github.io/Trajectory/).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
