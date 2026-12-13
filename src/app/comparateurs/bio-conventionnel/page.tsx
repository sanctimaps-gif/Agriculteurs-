import { ArticlePage } from "@/components/article/ArticlePage";
import { BIO_CONV_ARTICLE } from "@/content/articles/comparatifs";

export const metadata = { title: "Bio et conventionnel" };

export default function Page() {
  return <ArticlePage article={BIO_CONV_ARTICLE} breadcrumbs={[{ label: "Comparateurs", href: "/comparateurs" }, { label: "Bio et conventionnel" }]} />;
}
