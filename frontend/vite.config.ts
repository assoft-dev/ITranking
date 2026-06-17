import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@core": path.resolve(__dirname, "src/core"),
      "@IAdmin": path.resolve(__dirname, "src/modulos/IAdmin"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
  },
  plugins: [react()],
  server: { port: 5173 },
});
