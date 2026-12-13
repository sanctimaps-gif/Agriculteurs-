"use client";

import { withBase } from "@/lib/runtime";

export const ACCEPTED = ".pdf,.txt,.md,.csv,.docx,.html,.htm";
export const MAX_FILE_BYTES = 30 * 1024 * 1024;

/** Extrait le texte d'un fichier dans le navigateur (aucun envoi réseau). Renvoie une entrée par page pour les PDF. */
export async function extractText(file: File): Promise<{ pages: string[]; mediaType: string }> {
  if (file.size > MAX_FILE_BYTES) throw new Error(`« ${file.name} » dépasse 30 Mo.`);
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = withBase("/vendor/pdf.worker.min.mjs");
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const doc = await task.promise;
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        text += item.str + (item.hasEOL ? "\n" : " ");
      }
      pages.push(text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim());
    }
    await task.destroy();
    if (!pages.some((p) => p.length > 20)) {
      throw new Error(`« ${file.name} » ne contient pas de texte lisible (PDF scanné ?). Une reconnaissance de caractères (OCR) serait nécessaire.`);
    }
    return { pages, mediaType: "application/pdf" };
  }
  if (name.endsWith(".docx")) {
    const mammoth = (await import("mammoth/mammoth.browser.js")).default;
    const r = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { pages: [r.value.trim()], mediaType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
  }
  if (name.endsWith(".html") || name.endsWith(".htm")) {
    const html = await file.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("script,style,noscript").forEach((n) => n.remove());
    return { pages: [(doc.body?.innerText ?? doc.body?.textContent ?? "").trim()], mediaType: "text/html" };
  }
  if (/\.(txt|md|csv)$/.test(name) || file.type.startsWith("text/")) {
    return { pages: [(await file.text()).trim()], mediaType: file.type || "text/plain" };
  }
  throw new Error(`Format non pris en charge : « ${file.name} ». Formats acceptés : PDF, Word (.docx), texte, Markdown, CSV, HTML.`);
}
