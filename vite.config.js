import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  base: "/nomade/",
  plugins: [react()],
  build: { target: "es2022" },
});
