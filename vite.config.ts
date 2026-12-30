import { execSync } from "node:child_process";
import path from "node:path";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

const version = () => {
  try {
    return execSync("git rev-parse --short=7 HEAD").toString().trim();
  } catch {
    return "dev";
  }
};

// https://vitejs.dev/config/
export default defineConfig({
  // GitHub Pages serves the game from /The-Challenge/
  base: "/The-Challenge/",
  define: {
    __APP_VERSION__: JSON.stringify((process.env.APP_VERSION || version()).slice(0, 7)),
    __APP_NAME__: JSON.stringify("The Challenge"),
  },
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
