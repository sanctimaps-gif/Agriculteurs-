import Link from "next/link";
import { Badge } from "@/components/ui/bits";
import type { EditorialStatus } from "@/lib/types";

export function EditorialBadge({ status }: { status: EditorialStatus }) {
  if (status === "publie") return <Badge tone="vert">Fiche publiée</Badge>;
  if (status === "a_verifier") return <Badge tone="terre">À vérifier</Badge>;
  return <Badge tone="beige">En rédaction</Badge>;
}

export function RelatedLinks({ links }: { links?: { href: string; label: string }[] }) {
  if (!links?.length) return null;
  return (
    <nav aria-label="Liens connexes" className="mt-8">
      <h2 className="text-lg">Pour aller plus loin</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block rounded-full border border-beige bg-white px-3 py-1 text-sm hover:border-agri">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
