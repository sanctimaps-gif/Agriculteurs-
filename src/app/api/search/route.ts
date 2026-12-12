import { searchDocuments } from "@/lib/search/corpus";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 200) ?? "";
  if (q.trim().length < 2) return Response.json({ results: [] });
  const results = searchDocuments(q, 20).map((d) => ({ id: d.id, title: d.title, url: d.url, kind: d.kind, excerpt: d.excerpt }));
  return Response.json({ results });
}
