import { viteSingleFile } from "vite-plugin-singlefile";
export default {
  base: "./",
  plugins: [viteSingleFile()],
  build: { outDir: "showroom", rollupOptions: { input: "studio.html" } },
};
