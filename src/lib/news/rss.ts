/**
 * Lecture de flux RSS 2.0 / Atom déclarés par l'administrateur (variable NEWS_FEEDS).
 * Seuls le titre, le lien, la date et un court extrait sont repris, avec la source :
 * l'article complet reste sur le site de l'éditeur (respect du droit d'auteur).
 */

export interface FeedConfig { id: string; name: string; url: string; category: string; territory: string }
export interface NewsItem { title: string; link: string; date: string | null; excerpt: string; feedId: string; feedName: string; category: string; territory: string }

/** Format : id|Nom|URL|categorie|territoire, entrées séparées par des virgules ou des retours à la ligne. */
export function parseFeedConfig(raw: string | undefined): FeedConfig[] {
  if (!raw) return [];
  return raw
    .split(/[\n,]+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p.length >= 3 && /^https:\/\//.test(p[2]))
    .map(([id, name, url, category = "general", territory = "france"]) => ({ id, name, url, category, territory }));
}

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"))?.[1];

function safeLink(href: string | undefined): string | null {
  if (!href) return null;
  try {
    const u = new URL(decode(href));
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function parseFeed(xml: string, feed: FeedConfig): NewsItem[] {
  const blocks = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi), ...xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/gi)].map((m) => m[0]);
  return blocks
    .map((b) => {
      const atomHref = b.match(/<link[^>]*href="([^"]+)"/i)?.[1];
      const link = safeLink(tag(b, "link") || atomHref);
      const rawDate = tag(b, "pubDate") ?? tag(b, "updated") ?? tag(b, "published") ?? tag(b, "dc:date");
      const d = rawDate ? new Date(decode(rawDate)) : null;
      const excerpt = decode(tag(b, "description") ?? tag(b, "summary") ?? "").slice(0, 280);
      return {
        title: decode(tag(b, "title") ?? "").slice(0, 300),
        link: link ?? "",
        date: d && !isNaN(d.getTime()) ? d.toISOString() : null,
        excerpt,
        feedId: feed.id,
        feedName: feed.name,
        category: feed.category,
        territory: feed.territory,
      };
    })
    .filter((i) => i.title && i.link);
}

export async function fetchAllFeeds(feeds: FeedConfig[]): Promise<{ items: NewsItem[]; errors: { feed: string; error: string }[] }> {
  const results = await Promise.allSettled(
    feeds.map(async (f) => {
      const res = await fetch(f.url, { next: { revalidate: 3600 }, headers: { "User-Agent": "AgriTerre/1.0 (agrégateur de titres)" }, signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseFeed(await res.text(), f);
    }),
  );
  const items: NewsItem[] = [];
  const errors: { feed: string; error: string }[] = [];
  results.forEach((r, i) => (r.status === "fulfilled" ? items.push(...r.value) : errors.push({ feed: feeds[i].name, error: (r.reason as Error).message })));
  items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  return { items: items.slice(0, 100), errors };
}
