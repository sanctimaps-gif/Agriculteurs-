import { describe, expect, it } from "vitest";
import { parseFeed, parseFeedConfig } from "@/lib/news/rss";

const feed = { id: "t", name: "Test", url: "https://exemple.org/rss", category: "general", territory: "france" };

describe("flux d'actualités", () => {
  it("lit la configuration et refuse les URL non https", () => {
    const c = parseFeedConfig("a|Flux A|https://a.org/rss|marches|france\nb|Flux B|http://b.org/rss");
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ id: "a", category: "marches" });
  });
  it("analyse un flux RSS (CDATA, entités) et neutralise les liens dangereux", () => {
    const xml = `<rss><channel>
      <item><title><![CDATA[Récolte & prix]]></title><link>https://a.org/1</link><pubDate>Fri, 11 Dec 2026 08:00:00 GMT</pubDate><description>&lt;p&gt;Texte&lt;/p&gt;</description></item>
      <item><title>Piège</title><link>javascript:alert(1)</link></item>
    </channel></rss>`;
    const items = parseFeed(xml, feed);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ title: "Récolte & prix", link: "https://a.org/1", excerpt: "Texte" });
    expect(items[0].date).toBe("2026-12-11T08:00:00.000Z");
  });
  it("analyse un flux Atom", () => {
    const xml = `<feed><entry><title>Atom</title><link href="https://b.org/x"/><updated>2026-12-10T10:00:00Z</updated><summary>Résumé</summary></entry></feed>`;
    expect(parseFeed(xml, feed)[0]).toMatchObject({ title: "Atom", link: "https://b.org/x" });
  });
});
