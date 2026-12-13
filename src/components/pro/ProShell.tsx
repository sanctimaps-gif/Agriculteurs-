"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CalendarCheck, CloudOff, Eye, HardDrive, NotebookPen, Plus, Search } from "lucide-react";
import { useWorkspace } from "@/lib/pro/use-workspace";
import { activeModules, PROFILES } from "@/lib/pro/profiles";
import { ROLE_LABELS, type Role } from "@/lib/pro/permissions";
import { Onboarding } from "./Onboarding";
import { QuickEntry } from "./QuickEntry";

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const up = () => setOnline(navigator.onLine);
    up();
    window.addEventListener("online", up);
    window.addEventListener("offline", up);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", up); };
  }, []);
  return online;
}

/** Coque de l'espace professionnel : navigation adaptée au profil, état des données, saisie rapide. */
export function ProShell({ children }: { children: ReactNode }) {
  const { ws, ready, exists } = useWorkspace();
  const path = usePathname().replace(/\/$/, "") || "/pro";
  const router = useRouter();
  const online = useOnline();
  const [quick, setQuick] = useState<null | "activities" | "observations" | "tasks">(null);
  const [q, setQ] = useState("");
  const mods = activeModules(ws.farm?.profiles ?? [], ws.settings.modules);
  const member = ws.data.members.find((m) => m.id === ws.settings.currentMember);
  const allowWithoutFarm = path.startsWith("/pro/donnees");

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Link href="/pro" className="mr-auto text-sm font-semibold text-foret">AgriTerre Exploitation{ws.farm ? ` · ${ws.farm.name}` : ""}</Link>
        <span className="inline-flex items-center gap-1 rounded-full bg-vert-clair px-2 py-1" title="Aucun compte n'est configuré : les données restent sur cet appareil et ne sont pas synchronisées.">
          <HardDrive className="h-3.5 w-3.5" aria-hidden /> Sur cet appareil · non synchronisé
        </span>
        {ws.sync.lastExportAt && <span className="rounded-full bg-beige px-2 py-1">Sauvegarde : {new Date(ws.sync.lastExportAt).toLocaleDateString("fr-FR")}</span>}
        {!online && <span className="inline-flex items-center gap-1 rounded-full bg-terre/10 px-2 py-1 text-terre" role="status"><CloudOff className="h-3.5 w-3.5" aria-hidden /> Hors connexion : la saisie continue sur l’appareil</span>}
        {member && <span className="inline-flex items-center gap-1 rounded-full bg-ardoise/10 px-2 py-1"><Eye className="h-3.5 w-3.5" aria-hidden /> Vue : {String(member.name)} ({ROLE_LABELS[member.role as Role]})</span>}
      </div>
      {ws.demo && (
        <p className="mt-3 rounded-xl border-2 border-terre bg-terre/10 p-3 text-sm font-medium text-terre" role="note">
          Démonstration — données fictives ({PROFILES[ws.demo].label}). Elles ne décrivent aucune exploitation réelle. <Link href="/pro/donnees" className="underline">Quitter la démonstration</Link>
        </p>
      )}
      {!ready ? (
        <p className="py-24 text-center">Chargement de votre espace…</p>
      ) : !exists && !allowWithoutFarm ? (
        <Onboarding />
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Modules de l'espace professionnel" className="min-w-0 lg:sticky lg:top-4 lg:self-start">
            <form onSubmit={(e) => { e.preventDefault(); router.push(`/pro/recherche?q=${encodeURIComponent(q)}`); }} className="relative mb-3">
              <label htmlFor="pro-search" className="sr-only">Rechercher dans mon exploitation</label>
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ardoise/50" aria-hidden />
              <input id="pro-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="w-full rounded-xl border border-beige py-2.5 pl-9 pr-3 text-sm" />
            </form>
            <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
              {mods.map((m) => {
                const active = m.href === "/pro" ? path === "/pro" : path.startsWith(m.href);
                return (
                  <li key={m.id} className="shrink-0">
                    <Link href={m.href} aria-current={active ? "page" : undefined} className={`block rounded-xl px-3 py-2 text-sm ${active ? "bg-foret text-white" : "hover:bg-vert-clair"}`}>
                      <span className="lg:hidden">{m.short}</span><span className="hidden lg:inline">{m.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="min-w-0">{children}</div>
        </div>
      )}
      {exists && (
        <div className="fixed inset-x-0 bottom-0 z-[1100] border-t border-beige bg-white/95 p-2 backdrop-blur md:inset-x-auto md:bottom-4 md:right-4 md:rounded-2xl md:border md:shadow-lg">
          <div className="mx-auto flex max-w-md justify-around gap-1 md:gap-2">
            <button onClick={() => setQuick("activities")} className="flex flex-1 flex-col items-center rounded-xl bg-foret px-3 py-2 text-xs font-medium text-white"><Plus className="h-5 w-5" aria-hidden />Intervention</button>
            <button onClick={() => setQuick("observations")} className="flex flex-1 flex-col items-center rounded-xl px-3 py-2 text-xs hover:bg-vert-clair"><NotebookPen className="h-5 w-5" aria-hidden />Observation</button>
            <button onClick={() => setQuick("tasks")} className="flex flex-1 flex-col items-center rounded-xl px-3 py-2 text-xs hover:bg-vert-clair"><CalendarCheck className="h-5 w-5" aria-hidden />Tâche</button>
          </div>
        </div>
      )}
      {quick && <QuickEntry kind={quick} onClose={() => setQuick(null)} />}
    </div>
  );
}
