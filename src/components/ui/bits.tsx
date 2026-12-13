import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import type { FeatureStatus, SourceRef } from "@/lib/types";

export function Card({ children, className = "", href }: { children: ReactNode; className?: string; href?: string }) {
  const cls = `block rounded-2xl border border-beige bg-white p-5 shadow-sm ${href ? "transition hover:-translate-y-0.5 hover:border-agri hover:shadow-md" : ""} ${className}`;
  return href ? <Link href={href} className={cls}>{children}</Link> : <div className={cls}>{children}</div>;
}

export function Badge({ children, tone = "vert" }: { children: ReactNode; tone?: "vert" | "terre" | "gris" | "rouge" | "beige" }) {
  const tones = {
    vert: "bg-vert-clair text-foret",
    terre: "bg-terre/10 text-terre",
    gris: "bg-ardoise/10 text-ardoise",
    rouge: "bg-red-50 text-red-800",
    beige: "bg-beige text-ardoise",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export const FEATURE_STATUS: Record<FeatureStatus, { label: string; tone: "vert" | "terre" | "gris" | "rouge" | "beige" }> = {
  operationnel: { label: "Opérationnel", tone: "vert" },
  partiel: { label: "Partiellement opérationnel", tone: "beige" },
  en_cours: { label: "En cours", tone: "beige" },
  a_configurer: { label: "À configurer", tone: "terre" },
  demonstration: { label: "En démonstration", tone: "gris" },
  indisponible: { label: "Indisponible", tone: "rouge" },
};

export function StatusBadge({ status }: { status: FeatureStatus }) {
  const s = FEATURE_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function SourceList({ sources, title = "Sources", verifiedAt }: { sources: SourceRef[]; title?: string; verifiedAt?: string }) {
  if (!sources.length) return null;
  return (
    <aside className="mt-8 rounded-2xl border border-beige bg-vert-clair/50 p-5 text-sm">
      <h2 className="text-lg">{title}</h2>
      <ul className="mt-2 space-y-1">
        {sources.map((s, i) => (
          <li key={i}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-agri underline">
              {s.title}
            </a>
            {s.publisher && <span> — {s.publisher}</span>}
            {s.date && <span> ({s.date})</span>}
            {s.note && <span className="text-ardoise/70"> · {s.note}</span>}
            <ExternalLink className="ml-1 inline h-3 w-3" aria-hidden />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ardoise/70">
        {verifiedAt ? `Dernière vérification éditoriale : ${verifiedAt}.` : "Les liens pointent vers les pages d'accueil ou rubriques officielles des organismes ; la vérification de disponibilité est suivie dans le registre des sources."}
      </p>
    </aside>
  );
}

export function Callout({ children, tone = "info", title }: { children: ReactNode; tone?: "info" | "warning"; title?: string }) {
  return (
    <div role="note" className={`rounded-xl border-l-4 p-4 text-sm ${tone === "warning" ? "border-terre bg-beige/60" : "border-agri bg-vert-clair"}`}>
      {title && <p className="mb-1 font-semibold text-foret">{title}</p>}
      {children}
    </div>
  );
}

export function Prose({ text }: { text: string }) {
  // Paragraphes séparés par une ligne vide ; lignes commençant par "- " => liste.
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="prose-agri">
      {blocks.map((b, i) =>
        b.split("\n").every((l) => l.trim().startsWith("- ")) ? (
          <ul key={i}>{b.split("\n").map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>
        ) : (
          <p key={i}>{b}</p>
        ),
      )}
    </div>
  );
}

export function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-agri underline">
      {children}
      <ExternalLink className="ml-1 inline h-3 w-3" aria-hidden />
    </a>
  );
}
