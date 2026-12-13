// Indexe les documents fournis par le propriétaire du site (connaissances/<id>/) pour les assistants.
// Usage : node scripts/build-knowledge.mjs [dossier-source] [dossier-sortie-generee] [dossier-public]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const SRC = process.argv[2] ?? "connaissances";
const OUT = process.argv[3] ?? "src/generated/connaissances";
const PUB = process.argv[4] ?? "public/connaissances";
const EXT = new Set([".pdf", ".docx", ".txt", ".md", ".csv", ".html", ".htm"]);

function chunk(text, size = 1200) {
  const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const out = [];
  let cur = "";
  for (const p of paras) {
    if (cur && cur.length + p.length > size) { out.push(cur); cur = ""; }
    cur = cur ? `${cur}\n\n${p}` : p;
  }
  if (cur) out.push(cur);
  return out.flatMap((c) => { const r = []; for (let i = 0; i < c.length; i += 1800) r.push(c.slice(i, i + 1800)); return r; });
}

async function extract(file) {
  const ext = path.extname(file).toLowerCase();
  const buf = readFileSync(file);
  if (ext === ".pdf") {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const task = pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, isEvalSupported: false });
    const doc = await task.promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const c = await (await doc.getPage(i)).getTextContent();
      pages.push(c.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join("").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim());
    }
    await task.destroy();
    if (!pages.some((p) => p.length > 20)) throw new Error("PDF sans texte lisible (scanné ?)");
    return pages;
  }
  if (ext === ".docx") {
    const mammoth = (await import("mammoth")).default;
    return [(await mammoth.extractRawText({ buffer: buf })).value.trim()];
  }
  const text = buf.toString("utf8");
  if (ext === ".html" || ext === ".htm") {
    return [text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/p>|<\/h\d>|<\/li>/gi, "\n\n").replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/[ \t]+/g, " ").trim()];
  }
  return [text.trim()];
}

const cfg = JSON.parse(readFileSync(path.join(SRC, "assistants.json"), "utf8"));
rmSync(OUT, { recursive: true, force: true });
rmSync(PUB, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
mkdirSync(PUB, { recursive: true });

const index = [];
const errors = [];
for (const c of cfg.collections) {
  const dir = path.join(SRC, c.id);
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => EXT.has(path.extname(f).toLowerCase()) && statSync(path.join(dir, f)).isFile()).sort() : [];
  const documents = [];
  const passages = [];
  for (const f of files) {
    const full = path.join(dir, f);
    const metaFile = `${full}.meta.json`;
    const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, "utf8")) : {};
    try {
      const pages = await extract(full);
      const docId = createHash("sha256").update(readFileSync(full)).digest("hex").slice(0, 16);
      documents.push({ id: docId, file: f, titre: meta.titre ?? f, editeur: meta.editeur ?? null, date: meta.date ?? null, url: meta.url ?? null, pages: pages.length, taille: statSync(full).size });
      pages.forEach((p, pi) => chunk(p).forEach((t, ci) => passages.push({ id: `${docId}:${pi}:${ci}`, docId, titre: meta.titre ?? f, page: pages.length > 1 ? pi + 1 : null, text: t })));
    } catch (e) {
      errors.push(`${c.id}/${f} : ${e.message}`);
    }
  }
  index.push({ id: c.id, nom: c.nom ?? null, description: c.description ?? null, consignes: c.consignes ?? null, mode: c.mode, documents, passages: passages.length });
  if (passages.length) {
    const json = JSON.stringify({ id: c.id, passages });
    writeFileSync(path.join(OUT, `${c.id}.json`), json);
    writeFileSync(path.join(PUB, `${c.id}.json`), json);
  }
}
writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 2) + "\n");
const withDocs = index.filter((c) => c.passages);
writeFileSync(path.join(OUT, "loaders.ts"),
  `// Fichier généré par scripts/build-knowledge.mjs — ne pas modifier à la main.\nexport const LOADERS: Record<string, () => Promise<{ default: { id: string; passages: { id: string; docId: string; titre: string; page: number | null; text: string }[] } }>> = {\n${withDocs.map((c) => `  ${JSON.stringify(c.id)}: () => import("./${c.id}.json"),`).join("\n")}\n};\n`);
console.log(`${index.length} collections, ${withDocs.length} avec documents, ${index.reduce((n, c) => n + c.documents.length, 0)} documents.`);
if (errors.length) { console.error("Erreurs :\n" + errors.join("\n")); process.exitCode = 1; }
