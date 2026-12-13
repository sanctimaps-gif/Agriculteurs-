// Copie le « worker » de pdf.js dans public/ pour la lecture des PDF dans le navigateur (Mes assistants).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
const src = "node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs";
if (existsSync(src)) {
  mkdirSync("public/vendor", { recursive: true });
  copyFileSync(src, "public/vendor/pdf.worker.min.mjs");
}
