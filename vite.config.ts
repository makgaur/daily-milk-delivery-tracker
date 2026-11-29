import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/daily-milk-delivery-tracker/",
  plugins: [react()],
});
