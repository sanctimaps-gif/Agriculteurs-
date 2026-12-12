"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { Callout } from "@/components/ui/bits";

export function AccountPanel({ configured }: { configured: boolean }) {
  const sb = getBrowserSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ display_name: string | null; role: string; is_minor: boolean } | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("login");

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return;
    sb.from("profiles").select("display_name, role, is_minor").eq("id", session.user.id).maybeSingle().then(({ data }) => setProfile(data));
  }, [sb, session]);

  if (!configured || !sb) {
    return (
      <Callout tone="warning" title="Comptes non configurés sur cette instance">
        <p>Les comptes reposent sur Supabase Auth. Pour les activer, renseignez <code>NEXT_PUBLIC_SUPABASE_URL</code> et <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> puis appliquez les migrations (voir GUIDE_DEPLOIEMENT.md).</p>
        <p className="mt-2">En attendant, toutes les fonctions personnelles (favoris, historique, projet d&apos;orientation, exploitation) fonctionnent <strong>en local sur votre appareil</strong>.</p>
      </Callout>
    );
  }

  if (session) {
    return (
      <div className="max-w-xl space-y-4">
        <p>Connecté·e : <strong>{session.user.email}</strong></p>
        {profile && <p>Rôle : <strong>{profile.role}</strong>{profile.is_minor && " · profil mineur (protections renforcées)"}</p>}
        <button type="button" className="rounded-md bg-foret px-4 py-2 text-white" onClick={() => sb.auth.signOut()}>Se déconnecter</button>
        <div className="rounded-xl border border-beige bg-white p-4 text-sm">
          <p className="font-semibold">Mes données</p>
          <p>Export : depuis <a className="text-agri underline" href="/mon-espace">Mon espace</a> (données locales). Suppression du compte : contactez l&apos;administrateur de l&apos;instance (la suppression automatique nécessite une fonction serveur dédiée — à configurer).</p>
        </div>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const { error } =
      mode === "login"
        ? await sb!.auth.signInWithPassword({ email, password })
        : await sb!.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/compte` } });
    setMsg(error ? `Erreur : ${error.message}` : mode === "signup" ? "Compte créé : vérifiez votre boîte e-mail pour confirmer." : null);
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-3">
      <div className="flex gap-2 text-sm">
        <button type="button" aria-pressed={mode === "login"} className={mode === "login" ? "font-bold underline" : ""} onClick={() => setMode("login")}>Connexion</button>
        <button type="button" aria-pressed={mode === "signup"} className={mode === "signup" ? "font-bold underline" : ""} onClick={() => setMode("signup")}>Créer un compte</button>
      </div>
      <label className="block text-sm">E-mail<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded border border-beige px-3 py-2" /></label>
      <label className="block text-sm">Mot de passe<input type="password" required minLength={10} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded border border-beige px-3 py-2" /></label>
      <button type="submit" className="rounded-md bg-foret px-4 py-2 text-white">{mode === "login" ? "Se connecter" : "Créer mon compte"}</button>
      {msg && <p role="status" className="text-sm">{msg}</p>}
      <p className="text-xs text-ardoise/70">Nous ne collectons que l&apos;e-mail. Mot de passe de 10 caractères minimum.</p>
    </form>
  );
}
