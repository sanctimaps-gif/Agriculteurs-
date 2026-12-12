"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export function GlobalSearchBox({ large = false, initial = "" }: { large?: boolean; initial?: string }) {
  const [q, setQ] = useState(initial);
  const router = useRouter();
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/recherche?q=${encodeURIComponent(q.trim())}`);
      }}
      className={`flex items-center gap-2 rounded-full bg-white p-1.5 shadow-lg ${large ? "text-lg" : ""}`}
    >
      <label htmlFor="global-search" className="sr-only">Rechercher dans AgriTerre</label>
      <Search className="ml-3 h-5 w-5 text-agri" aria-hidden />
      <input
        id="global-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Blé tendre, PAC, conversion bio, métiers de l'eau…"
        className="min-w-0 flex-1 bg-transparent px-2 py-2 text-ardoise outline-none"
      />
      <button type="submit" className="rounded-full bg-agri px-5 py-2 font-semibold text-white hover:bg-foret">Rechercher</button>
    </form>
  );
}
