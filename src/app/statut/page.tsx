import { PageShell } from "@/components/layout/PageShell";
import { FEATURES } from "@/content/features";
import { StatusBadge, FEATURE_STATUS } from "@/components/ui/bits";

export const metadata = { title: "Statut des fonctionnalités" };

export default function Page() {
  const lots = [...new Set(FEATURES.map((f) => f.lot))].sort((a, b) => a - b);
  return (
    <PageShell sectionId="admin" title="Statut des fonctionnalités" breadcrumbs={[{ label: "Statut des fonctionnalités" }]} noFavorite
      intro="AgriTerre affiche honnêtement ce qui fonctionne, ce qui est en cours et ce qui nécessite une configuration (clés d'API, base de données). Aucune fonctionnalité décorative n'est présentée comme opérationnelle.">
      <div className="mb-6 flex flex-wrap gap-3 text-sm">
        {Object.entries(FEATURE_STATUS).map(([k]) => (
          <span key={k} className="flex items-center gap-1"><StatusBadge status={k as keyof typeof FEATURE_STATUS} /> {FEATURES.filter((f) => f.status === k).length}</span>
        ))}
      </div>
      {lots.map((lot) => (
        <section key={lot} className="mb-8">
          <h2 className="text-xl">Lot {lot}</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-beige text-xs uppercase text-terre">
                <tr><th className="py-2 pr-3">Fonctionnalité</th><th className="pr-3">Statut</th><th className="pr-3">Détail</th><th>Prérequis</th></tr>
              </thead>
              <tbody>
                {FEATURES.filter((f) => f.lot === lot).map((f) => (
                  <tr key={f.id} className="border-b border-beige/60 align-top">
                    <td className="py-2 pr-3 font-medium">{f.name}</td>
                    <td className="py-2 pr-3"><StatusBadge status={f.status} /></td>
                    <td className="py-2 pr-3">{f.detail}</td>
                    <td className="py-2 text-xs text-ardoise/70">{f.requires ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </PageShell>
  );
}
