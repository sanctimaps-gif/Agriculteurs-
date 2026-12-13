import { ArticlePage } from "@/components/article/ArticlePage";
import { OGM_ARTICLE } from "@/content/articles/comparatifs";

export const metadata = { title: "OGM et nouvelles techniques génomiques" };

export default function Page() {
  return <ArticlePage article={OGM_ARTICLE} breadcrumbs={[{ label: "Comparateurs", href: "/comparateurs" }, { label: "OGM" }]} />;
}
