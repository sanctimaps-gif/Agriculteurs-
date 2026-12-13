import type { ReactNode } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "./ArticleBody";
import type { Article } from "@/content/articles/types";

export function ArticlePage({ article, breadcrumbs, before, after }: { article: Article; breadcrumbs?: { label: string; href?: string }[]; before?: ReactNode; after?: ReactNode }) {
  return (
    <PageShell sectionId={article.sectionId} title={article.title} intro={article.intro} breadcrumbs={breadcrumbs}>
      {before}
      <ArticleBody article={article} />
      {after}
    </PageShell>
  );
}
