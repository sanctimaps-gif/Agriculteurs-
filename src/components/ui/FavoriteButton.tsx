"use client";
import { usePathname } from "next/navigation";
import { Star } from "lucide-react";
import { KEYS, useLocal, type PageRef } from "@/lib/local-store";

export function FavoriteButton({ title }: { title: string }) {
  const path = usePathname();
  const [favs, setFavs] = useLocal<PageRef[]>(KEYS.favorites, []);
  const isFav = favs.some((f) => f.path === path);
  return (
    <button
      type="button"
      aria-pressed={isFav}
      onClick={() => setFavs(isFav ? favs.filter((f) => f.path !== path) : [{ path, title, at: Date.now() }, ...favs])}
      className={`no-print flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm ${isFav ? "border-agri bg-vert-clair text-foret" : "border-beige hover:bg-vert-clair"}`}
    >
      <Star className={`h-4 w-4 ${isFav ? "fill-agri text-agri" : ""}`} aria-hidden />
      {isFav ? "Dans mes favoris" : "Ajouter aux favoris"}
    </button>
  );
}
