"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Flag, Send } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Callout } from "@/components/ui/bits";

const CATEGORIES = ["cultures", "elevage", "materiel", "bio", "sols", "eau", "recherche", "formation", "metiers", "environnement", "actualites", "territoires"] as const;
const TYPES = { discussion: "Discussion", question: "Question", evenement: "Événement", ressource: "Ressource" } as const;
const REASONS = { spam: "Spam", harcelement: "Harcèlement", desinformation: "Désinformation", contenu_illicite: "Contenu illicite", donnees_personnelles: "Données personnelles", mineur_en_danger: "Mineur en danger", autre: "Autre" } as const;

interface Post { id: string; title: string; body: string; category: string; post_type: keyof typeof TYPES; created_at: string; author_id: string }

/** Forum communautaire : lecture et publication réservées aux membres connectés, signalement, modération (RLS). */
export function Community() {
  const sb = getBrowserSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [cat, setCat] = useState<string>("");
  const [form, setForm] = useState({ title: "", body: "", category: "cultures", post_type: "discussion" });
  const [msg, setMsg] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return;
    let q = sb.from("posts").select("id,title,body,category,post_type,created_at,author_id").eq("status", "publie").order("created_at", { ascending: false }).limit(50);
    if (cat) q = q.eq("category", cat);
    q.then(({ data, error }) => {
      if (error) setMsg(`Lecture impossible : ${error.message}`);
      else setPosts((data ?? []) as Post[]);
    });
  }, [sb, session, cat, reload]);

  if (!isSupabaseConfigured() || !sb) {
    return (
      <Callout tone="warning" title="Communauté : à configurer">
        Les échanges entre membres nécessitent une base de données (Supabase) et des comptes. Ce service n&apos;est pas configuré sur cette installation : aucun message ne peut être publié ni lu ici. Les administrateurs trouveront la marche à suivre dans le guide de déploiement (variables <code>NEXT_PUBLIC_SUPABASE_URL</code> et <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, migrations SQL).
      </Callout>
    );
  }

  if (!session) {
    return (
      <Callout title="Réservé aux membres">
        Pour lire et publier dans la communauté, <Link href="/compte" className="underline">connectez-vous ou créez un compte</Link>. Les échanges sont modérés et soumis à la charte.
      </Callout>
    );
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!sb || !session) return;
    const { error } = await sb.from("posts").insert({ ...form, title: form.title.trim(), body: form.body.trim(), author_id: session.user.id });
    if (error) return setMsg(`Publication refusée : ${error.message}`);
    setForm({ ...form, title: "", body: "" });
    setMsg("Message publié.");
    setReload((n) => n + 1);
  }

  async function report(id: string) {
    if (!sb || !session) return;
    const reason = prompt(`Motif du signalement (${Object.keys(REASONS).join(", ")}) :`, "autre");
    if (!reason || !(reason in REASONS)) return;
    const { error } = await sb.from("reports").insert({ reporter_id: session.user.id, target_type: "post", target_id: id, reason });
    setMsg(error ? `Signalement impossible : ${error.message}` : "Merci, le signalement a été transmis aux modérateurs.");
  }

  return (
    <div className="space-y-6">
      {msg && <p role="status" className="rounded-lg bg-beige/60 p-3 text-sm">{msg}</p>}
      <form onSubmit={publish} className="space-y-2 rounded-2xl border border-beige bg-white p-4">
        <h2 className="text-xl">Nouveau message</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <input required minLength={3} maxLength={200} aria-label="Titre" placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm sm:col-span-1" />
          <select aria-label="Thème" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select aria-label="Type" value={form.post_type} onChange={(e) => setForm({ ...form, post_type: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm">{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
        <textarea required maxLength={20000} rows={4} aria-label="Message" placeholder="Votre message (ne publiez ni adresse précise, ni coordonnées personnelles)" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full rounded-md border border-beige p-2 text-sm" />
        <button className="flex items-center gap-1 rounded-md bg-agri px-3 py-1.5 text-sm text-white"><Send className="h-4 w-4" /> Publier</button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="filtre" className="text-sm font-semibold">Thème</label>
        <select id="filtre" value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-md border border-beige px-2 py-1.5 text-sm"><option value="">Tous</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <ul className="space-y-3">
        {posts.map((p) => (
          <li key={p.id} className="rounded-xl border border-beige bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ardoise/70">
              <span className="rounded bg-vert-clair px-1.5 py-0.5 text-foret">{TYPES[p.post_type] ?? p.post_type}</span>
              <span>{p.category}</span>
              <span>· {new Date(p.created_at).toLocaleDateString("fr-FR")}</span>
              {p.author_id === session.user.id && <span>· vous</span>}
            </div>
            <h3 className="mt-1 text-lg">{p.title}</h3>
            <p className="mt-1 whitespace-pre-line text-sm">{p.body}</p>
            {p.author_id !== session.user.id && (
              <button onClick={() => report(p.id)} className="mt-2 flex items-center gap-1 text-xs text-ardoise/70 hover:text-terre"><Flag className="h-3 w-3" /> Signaler</button>
            )}
          </li>
        ))}
        {posts.length === 0 && <li className="text-sm text-ardoise/70">Aucun message pour le moment.</li>}
      </ul>
    </div>
  );
}
