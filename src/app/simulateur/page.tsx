import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Simulator } from "@/components/simulator/Simulator";

export const metadata = { title: "Simulateur d'exploitation agricole" };

export default function Page() {
  return (
    <PageShell sectionId="simulateur" wide intro={<>Créez une exploitation virtuelle, saisissez vos propres hypothèses (surfaces, rendements, prix, charges) et comparez des scénarios. Pour le suivi réel de vos parcelles, utilisez le <Link className="underline" href="/exploitation">carnet d&apos;exploitation</Link> ; pour comparer des scénarios côte à côte, le <Link className="underline" href="/comparateurs">comparateur</Link>.</>}>
      <Simulator />
    </PageShell>
  );
}
