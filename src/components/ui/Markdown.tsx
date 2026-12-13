import { withBase } from "@/lib/runtime";
import { Fragment, type ReactNode } from "react";

/**
 * Rendu Markdown minimal et SÛR (aucun HTML injecté) : titres, gras, italique,
 * listes, liens http(s)/internes, code en ligne, paragraphes.
 */

function safeHref(href: string): string | null {
  if (href.startsWith("#")) return href;
  if (href.startsWith("/")) return withBase(href);
  try {
    const u = new URL(href);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|`[^`]+`|_[^_\s][^_]*_|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const k = `${keyBase}-${i++}`;
    if (tok.startsWith("**")) out.push(<strong key={k}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) out.push(<code key={k}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("[")) {
      const mm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok)!;
      const href = safeHref(mm[2]);
      out.push(
        href ? (
          <a key={k} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
            {mm[1]}
          </a>
        ) : (
          mm[1]
        ),
      );
    } else out.push(<em key={k}>{tok.slice(1, -1)}</em>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  // URLs nues
  return out.flatMap((node, j): ReactNode[] => {
    if (typeof node !== "string") return [node];
    const parts = node.split(/(https?:\/\/[^\s)]+)/g);
    return parts.map((p, n) =>
      /^https?:\/\//.test(p) ? (
        <a key={`${keyBase}-u${j}-${n}`} href={p} target="_blank" rel="noopener noreferrer" className="break-all">
          {p}
        </a>
      ) : (
        <Fragment key={`${keyBase}-t${j}-${n}`}>{p}</Fragment>
      ),
    );
  });
}

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];
  let quote: string[][] | null = null;
  const flushQuote = () => {
    if (quote) {
      const k = `q${blocks.length}`;
      blocks.push(
        <blockquote key={k} className="my-3 border-l-4 border-agri/50 pl-3">
          {quote.filter((q) => q.length).map((q, i) => <p key={i}>{inline(q.join(" "), `${k}-${i}`)}</p>)}
        </blockquote>,
      );
      quote = null;
    }
  };
  const flushPara = () => {
    if (para.length) {
      blocks.push(<p key={`p${blocks.length}`}>{inline(para.join(" "), `p${blocks.length}`)}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((it, i) => <li key={i}>{inline(it, `l${blocks.length}-${i}`)}</li>);
      blocks.push(list.ordered ? <ol key={`o${blocks.length}`}>{items}</ol> : <ul key={`u${blocks.length}`}>{items}</ul>);
      list = null;
    }
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    const ul = /^\s*[-*•]\s+(.*)$/.exec(line);
    const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const bq = /^\s*>\s?(.*)$/.exec(line);
    if (bq) {
      flushPara();
      flushList();
      if (!quote) quote = [[]];
      if (bq[1].trim()) quote[quote.length - 1].push(bq[1].trim());
      else quote.push([]);
      continue;
    }
    flushQuote();
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if (h) {
      flushPara();
      flushList();
      const level = h[1].length;
      const content = inline(h[2], `h${blocks.length}`);
      blocks.push(level <= 2 ? <h2 key={`h${blocks.length}`}>{content}</h2> : <h3 key={`h${blocks.length}`}>{content}</h3>);
    } else if (ul || ol) {
      flushPara();
      const ordered = Boolean(ol);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push((ul ?? ol)![1]);
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushQuote();
  flushPara();
  flushList();
  return <div className={`prose-agri ${className}`}>{blocks}</div>;
}
