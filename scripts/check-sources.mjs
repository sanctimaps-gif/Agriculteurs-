#!/usr/bin/env node
/**
 * Vérifie la disponibilité des URL du registre des sources (src/content/sources.ts).
 * Usage : npm run sources:check  → écrit reports/sources-check.json et affiche un résumé.
 * Ne contourne aucune protection : une page qui refuse les robots est signalée, pas forcée.
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

const text = readFileSync(new URL("../src/content/sources.ts", import.meta.url), "utf8");
const entries = [...text.matchAll(/s\(\s*"([a-z0-9-]+)",\s*"([^"]+)",\s*"(https?:\/\/[^"]+)"/g)].map((m) => ({ id: m[1], name: m[2], url: m[3] }));
if (!entries.length) {
  console.error("Aucune source trouvée : le format du registre a changé ?");
  process.exit(1);
}

async function check(e) {
  const started = Date.now();
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(e.url, { method, redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "User-Agent": "AgriTerre-sources-check/1.0" } });
      if (method === "HEAD" && (res.status === 405 || res.status === 403)) continue;
      return { ...e, status: res.status, ok: res.ok, finalUrl: res.url, ms: Date.now() - started };
    } catch (err) {
      if (method === "GET") return { ...e, status: null, ok: false, error: String(err.cause?.code ?? err.name ?? err), ms: Date.now() - started };
    }
  }
}

const results = [];
const queue = [...entries];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) results.push(await check(queue.shift()));
}));
results.sort((a, b) => a.id.localeCompare(b.id));
mkdirSync(new URL("../reports/", import.meta.url), { recursive: true });
writeFileSync(new URL("../reports/sources-check.json", import.meta.url), JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2));
const ko = results.filter((r) => !r.ok);
console.log(`${results.length} sources vérifiées : ${results.length - ko.length} accessibles, ${ko.length} en échec.`);
for (const r of ko) console.log(`  ✗ ${r.id} — ${r.url} — ${r.status ?? r.error}`);
