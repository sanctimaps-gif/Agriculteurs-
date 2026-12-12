import { PageShell } from "@/components/layout/PageShell";
import { AccountPanel } from "@/components/home/AccountPanel";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Compte" };

export default function Page() {
  return (
    <PageShell sectionId="accueil" title="Mon compte" breadcrumbs={[{ label: "Compte" }]} noFavorite>
      <AccountPanel configured={isSupabaseConfigured()} />
    </PageShell>
  );
}
